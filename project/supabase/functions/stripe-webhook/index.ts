import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey, stripe-signature",
};

const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY")!;
const STRIPE_WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

interface StripeEvent {
  id: string;
  type: string;
  data: {
    object: any;
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const signature = req.headers.get("stripe-signature");
    if (!signature) {
      console.error("No stripe-signature header");
      return new Response(
        JSON.stringify({ error: "No signature" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.text();
    
    const stripe = (await import("npm:stripe@14")).default(STRIPE_SECRET_KEY);
    const event: StripeEvent = stripe.webhooks.constructEvent(
      body,
      signature,
      STRIPE_WEBHOOK_SECRET
    );

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: existingEvent } = await supabase
      .from("subscription_events")
      .select("id")
      .eq("stripe_event_id", event.id)
      .maybeSingle();

    if (existingEvent) {
      console.log(`Event ${event.id} already processed`);
      return new Response(
        JSON.stringify({ received: true, message: "Event already processed" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let userId: string | null = null;
    let processed = false;
    let errorMessage: string | null = null;

    try {
      switch (event.type) {
        case "customer.subscription.created":
        case "customer.subscription.updated":
          userId = await handleSubscriptionUpdate(supabase, event.data.object);
          processed = true;
          break;

        case "customer.subscription.deleted":
          userId = await handleSubscriptionDeleted(supabase, event.data.object);
          processed = true;
          break;

        case "invoice.paid":
          userId = await handleInvoicePaid(supabase, event.data.object);
          processed = true;
          break;

        case "invoice.payment_failed":
          userId = await handleInvoicePaymentFailed(supabase, event.data.object);
          processed = true;
          break;

        default:
          console.log(`Unhandled event type: ${event.type}`);
          processed = true;
      }
    } catch (error) {
      console.error(`Error processing event ${event.type}:`, error);
      errorMessage = error instanceof Error ? error.message : String(error);
    }

    await supabase.from("subscription_events").insert({
      user_id: userId,
      stripe_event_id: event.id,
      event_type: event.type,
      event_data: event,
      processed,
      processed_at: processed ? new Date().toISOString() : null,
      error_message: errorMessage,
    });

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function handleSubscriptionUpdate(supabase: any, subscription: any): Promise<string | null> {
  const customerId = subscription.customer;
  const userId = subscription.metadata?.user_id;

  if (!userId) {
    console.error("No user_id in subscription metadata");
    return null;
  }

  const status = subscription.status;
  const currentPeriodStart = new Date(subscription.current_period_start * 1000).toISOString();
  const currentPeriodEnd = new Date(subscription.current_period_end * 1000).toISOString();
  const cancelAtPeriodEnd = subscription.cancel_at_period_end;
  const canceledAt = subscription.canceled_at
    ? new Date(subscription.canceled_at * 1000).toISOString()
    : null;
  const trialEnd = subscription.trial_end
    ? new Date(subscription.trial_end * 1000).toISOString()
    : null;

  const { error } = await supabase
    .from("user_subscriptions")
    .upsert(
      {
        user_id: userId,
        stripe_customer_id: customerId,
        stripe_subscription_id: subscription.id,
        subscription_status: status,
        current_period_start: currentPeriodStart,
        current_period_end: currentPeriodEnd,
        cancel_at_period_end: cancelAtPeriodEnd,
        canceled_at: canceledAt,
        trial_end: trialEnd,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

  if (error) {
    console.error("Error updating subscription:", error);
    throw error;
  }

  if (status === "active" && currentPeriodStart) {
    await supabase
      .from("user_subscriptions")
      .update({
        scans_used_this_period: 0,
        period_scans_reset_at: currentPeriodStart,
      })
      .eq("user_id", userId);
  }

  return userId;
}

async function handleSubscriptionDeleted(supabase: any, subscription: any): Promise<string | null> {
  const userId = subscription.metadata?.user_id;

  if (!userId) {
    console.error("No user_id in subscription metadata");
    return null;
  }

  const { data: freePlan } = await supabase
    .from("subscription_plans")
    .select("id")
    .eq("name", "Free")
    .single();

  if (freePlan) {
    const { error } = await supabase
      .from("user_subscriptions")
      .update({
        subscription_plan_id: freePlan.id,
        subscription_status: "canceled",
        canceled_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (error) {
      console.error("Error updating subscription to canceled:", error);
      throw error;
    }
  }

  return userId;
}

async function handleInvoicePaid(supabase: any, invoice: any): Promise<string | null> {
  const customerId = invoice.customer;
  
  const { data: subscription } = await supabase
    .from("user_subscriptions")
    .select("user_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();

  if (!subscription) {
    console.error("No subscription found for customer");
    return null;
  }

  const userId = subscription.user_id;

  const { error } = await supabase.from("invoices").upsert(
    {
      user_id: userId,
      stripe_invoice_id: invoice.id,
      stripe_subscription_id: invoice.subscription,
      invoice_number: invoice.number,
      amount_due: invoice.amount_due,
      amount_paid: invoice.amount_paid,
      currency: invoice.currency,
      status: invoice.status,
      invoice_pdf_url: invoice.invoice_pdf,
      hosted_invoice_url: invoice.hosted_invoice_url,
      period_start: invoice.period_start
        ? new Date(invoice.period_start * 1000).toISOString()
        : null,
      period_end: invoice.period_end
        ? new Date(invoice.period_end * 1000).toISOString()
        : null,
      due_date: invoice.due_date
        ? new Date(invoice.due_date * 1000).toISOString()
        : null,
      paid_at: new Date().toISOString(),
    },
    { onConflict: "stripe_invoice_id" }
  );

  if (error) {
    console.error("Error saving invoice:", error);
    throw error;
  }

  return userId;
}

async function handleInvoicePaymentFailed(supabase: any, invoice: any): Promise<string | null> {
  const customerId = invoice.customer;
  
  const { data: subscription } = await supabase
    .from("user_subscriptions")
    .select("user_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();

  if (!subscription) {
    console.error("No subscription found for customer");
    return null;
  }

  const userId = subscription.user_id;

  const { error: invoiceError } = await supabase.from("invoices").upsert(
    {
      user_id: userId,
      stripe_invoice_id: invoice.id,
      stripe_subscription_id: invoice.subscription,
      invoice_number: invoice.number,
      amount_due: invoice.amount_due,
      amount_paid: invoice.amount_paid,
      currency: invoice.currency,
      status: invoice.status,
      invoice_pdf_url: invoice.invoice_pdf,
      hosted_invoice_url: invoice.hosted_invoice_url,
      period_start: invoice.period_start
        ? new Date(invoice.period_start * 1000).toISOString()
        : null,
      period_end: invoice.period_end
        ? new Date(invoice.period_end * 1000).toISOString()
        : null,
      due_date: invoice.due_date
        ? new Date(invoice.due_date * 1000).toISOString()
        : null,
    },
    { onConflict: "stripe_invoice_id" }
  );

  if (invoiceError) {
    console.error("Error saving failed invoice:", invoiceError);
  }

  const { error: subError } = await supabase
    .from("user_subscriptions")
    .update({
      subscription_status: "past_due",
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  if (subError) {
    console.error("Error updating subscription status:", subError);
    throw subError;
  }

  return userId;
}
