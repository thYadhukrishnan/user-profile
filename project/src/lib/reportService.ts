import { supabase } from './supabase';
import { ScanFormData, ScanResult } from './scanHelpers';

export interface SavedReport {
  id: string;
  email: string;
  form_data: ScanFormData;
  scan_result: ScanResult;
  created_at: string;
}

export async function saveReport(
  email: string,
  formData: ScanFormData,
  scanResult: ScanResult,
  sessionId: string
): Promise<{ success: boolean; error?: string; reportId?: string }> {
  try {
    const { data, error } = await supabase
      .from('free_reports')
      .insert({
        session_id: sessionId,
        email: email.toLowerCase().trim(),
        form_data: formData,
        scan_result: scanResult
      })
      .select('id')
      .single();

    if (error) {
      console.error('Error saving report:', error);
      return { success: false, error: error.message };
    }

    return { success: true, reportId: data.id };
  } catch (err) {
    console.error('Unexpected error saving report:', err);
    return { success: false, error: 'An unexpected error occurred' };
  }
}

export async function getReportById(reportId: string): Promise<{ success: boolean; report?: SavedReport; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('free_reports')
      .select('*')
      .eq('id', reportId)
      .single();

    if (error) {
      console.error('Error fetching report:', error);
      return { success: false, error: error.message };
    }

    return { success: true, report: data };
  } catch (err) {
    console.error('Unexpected error fetching report:', err);
    return { success: false, error: 'An unexpected error occurred' };
  }
}

export async function getReportsByEmail(email: string): Promise<{ success: boolean; reports?: SavedReport[]; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('free_reports')
      .select('*')
      .eq('email', email.toLowerCase().trim())
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching reports:', error);
      return { success: false, error: error.message };
    }

    return { success: true, reports: data || [] };
  } catch (err) {
    console.error('Unexpected error fetching reports:', err);
    return { success: false, error: 'An unexpected error occurred' };
  }
}
