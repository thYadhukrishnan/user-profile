import { supabase } from './supabase';


export async function updateFeedbackPositive(eventId: number): Promise<boolean> {
  try {

    const { error } = await supabase
      .from('usage_events')
      .update({ feedback: 'up'
        })
      .eq('id', eventId);

    if (error) {
      console.error('Error updating positive feedback:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Failed to update positive feedback:', err);
    return false;
  }
}

export async function updateFeedbackNegative(eventId: number, details?: string): Promise<boolean> {
  try {
    
    const updateData: { feedback: string; feedback_notes?: string; } = {
      feedback: 'down'
      
    };


    if (details && details.trim().length > 0) {
      updateData.feedback_notes = details.trim();
    }

    const { error } = await supabase
      .from('usage_events')
      .update(updateData)
      .eq('id', eventId);

    if (error) {
      console.error('Error updating negative feedback:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Failed to update negative feedback:', err);
    return false;
  }
}
