import { supabase } from './supabase';
import { getStoredUserId, findUserById, getUserTotalScanCount } from './userService';

const SESSION_TOKEN_KEY = 'toolbox_anonymous_session_token';
const REGISTERED_KEY = 'toolbox_user_registered';
const USER_ID_KEY = 'toolbox_user_id';
const ID_PRO_APP_ID = '98972623-f207-48c3-8765-d476f4231c69';
const FREE_SCANS_TOTAL = 10;

export interface SessionInfo {
  sessionId: string;
  sessionDbId: string | null;
  scanCount: number;
  isRegistered: boolean;
  scansRemaining: number;
  userId: string | null;
}

export type ScanStatus = 'green' | 'yellow' | 'red';

export function getScanStatus(scansRemaining: number): ScanStatus {
  if (scansRemaining >= 5) return 'green';
  if (scansRemaining >= 1) return 'yellow';
  return 'red';
}

function generateUUID(): string {
  return crypto.randomUUID();
}

export function isUserRegistered(): boolean {
  return localStorage.getItem(REGISTERED_KEY) === 'true' || localStorage.getItem(USER_ID_KEY) !== null;
}

export function markUserAsRegistered(): void {
  localStorage.setItem(REGISTERED_KEY, 'true');
  window.dispatchEvent(new Event('registration-change'));
  dispatchSessionUpdate();
}

export function getAppId(): string {
  return ID_PRO_APP_ID;
}

export async function getOrCreateSession(): Promise<SessionInfo> {
  let sessionToken = localStorage.getItem(SESSION_TOKEN_KEY);
  const storedUserId = getStoredUserId();

  let verifiedUserId: string | null = null;
  let isRegistered = false;

  if (storedUserId) {
    const user = await findUserById(storedUserId);
    if (user && user.is_registered) {
      verifiedUserId = user.id;
      isRegistered = true;
    } else {
      localStorage.removeItem(USER_ID_KEY);
      localStorage.removeItem(REGISTERED_KEY);
    }
  }

  if (!isRegistered) {
    isRegistered = localStorage.getItem(REGISTERED_KEY) === 'true';
  }

  if (!sessionToken) {
    sessionToken = generateUUID();
    localStorage.setItem(SESSION_TOKEN_KEY, sessionToken);

    const insertData: { session_token: string; user_id?: string } = {
      session_token: sessionToken
    };
    if (verifiedUserId) {
      insertData.user_id = verifiedUserId;
    }

    const { data: newSession, error } = await supabase
      .from('anonymous_sessions')
      .insert(insertData)
      .select('id')
      .single();

    if (error) {
      console.error('Error creating anonymous session:', error);
    }

    if (verifiedUserId) {
      const userScanCount = await getUserTotalScanCount(verifiedUserId, ID_PRO_APP_ID);
      return {
        sessionId: sessionToken,
        sessionDbId: newSession?.id || null,
        scanCount: userScanCount,
        isRegistered: true,
        scansRemaining: Math.max(0, FREE_SCANS_TOTAL - userScanCount),
        userId: verifiedUserId
      };
    }

    return {
      sessionId: sessionToken,
      sessionDbId: newSession?.id || null,
      scanCount: 0,
      isRegistered,
      scansRemaining: isRegistered ? FREE_SCANS_TOTAL : 1,
      userId: null
    };
  }

  const { data: sessionExists, error: sessionError } = await supabase
    .from('anonymous_sessions')
    .select('id, session_token, user_id')
    .eq('session_token', sessionToken)
    .maybeSingle();

  if (sessionError) {
    console.error('Error fetching anonymous session:', sessionError);
  }

  if (!sessionExists) {
    const insertData: { session_token: string; user_id?: string } = {
      session_token: sessionToken
    };
    if (verifiedUserId) {
      insertData.user_id = verifiedUserId;
    }

    const { data: newSession, error: insertError } = await supabase
      .from('anonymous_sessions')
      .insert(insertData)
      .select('id')
      .single();

    if (insertError) {
      console.error('Error creating anonymous session:', insertError);
    }

    if (verifiedUserId) {
      const userScanCount = await getUserTotalScanCount(verifiedUserId, ID_PRO_APP_ID);
      return {
        sessionId: sessionToken,
        sessionDbId: newSession?.id || null,
        scanCount: userScanCount,
        isRegistered: true,
        scansRemaining: Math.max(0, FREE_SCANS_TOTAL - userScanCount),
        userId: verifiedUserId
      };
    }

    return {
      sessionId: sessionToken,
      sessionDbId: newSession?.id || null,
      scanCount: 0,
      isRegistered,
      scansRemaining: isRegistered ? FREE_SCANS_TOTAL : 1,
      userId: null
    };
  }

  if (verifiedUserId && !sessionExists.user_id) {
    await supabase
      .from('anonymous_sessions')
      .update({ user_id: verifiedUserId })
      .eq('id', sessionExists.id);
  }

  if (verifiedUserId) {
    const userScanCount = await getUserTotalScanCount(verifiedUserId, ID_PRO_APP_ID);
    return {
      sessionId: sessionToken,
      sessionDbId: sessionExists.id,
      scanCount: userScanCount,
      isRegistered: true,
      scansRemaining: Math.max(0, FREE_SCANS_TOTAL - userScanCount),
      userId: verifiedUserId
    };
  }

  const { count, error: countError } = await supabase
    .from('usage_events')
    .select('*', { count: 'exact', head: true })
    .eq('anonymous_session_id', sessionExists.id)
    .eq('app_id', ID_PRO_APP_ID);

  if (countError) {
    console.error('Error counting usage events:', countError);
    return {
      sessionId: sessionToken,
      sessionDbId: sessionExists.id,
      scanCount: 0,
      isRegistered,
      scansRemaining: isRegistered ? FREE_SCANS_TOTAL : 1,
      userId: null
    };
  }

  const scanCount = count || 0;

  let scansRemaining: number;
  if (isRegistered) {
    scansRemaining = Math.max(0, FREE_SCANS_TOTAL - scanCount);
  } else {
    scansRemaining = Math.max(0, 1 - scanCount);
  }

  return {
    sessionId: sessionToken,
    sessionDbId: sessionExists.id,
    scanCount,
    isRegistered,
    scansRemaining,
    userId: null
  };
}

export interface ScanEventData {
  brand?: string;
  tonnage?: string;
  modelNumber?: string;
  serialNumber?: string;
  manufactureDate?: string;
  confidence?: string;
  equipmentType?: string;
}

export async function recordScanEvent(sessionToken: string, eventData: ScanEventData, userId?: string | null): Promise<number | null> {
  const { data: session } = await supabase
    .from('anonymous_sessions')
    .select('id, user_id')
    .eq('session_token', sessionToken)
    .maybeSingle();

  if (!session) {
    console.error('Session not found for token:', sessionToken);
    return null;
  }

  const confidenceNum = eventData.confidence
    ? parseFloat(eventData.confidence.replace('%', '')) / 100
    : null;

  const effectiveUserId = userId || session.user_id || getStoredUserId();

  const { data, error } = await supabase
    .from('usage_events')
    .insert({
      app_id: ID_PRO_APP_ID,
      unit_type: 'scan',
      anonymous_session_id: session.id,
      user_id: effectiveUserId || null,
      brand: eventData.brand || null,
      equipment_type: eventData.equipmentType || 'hvac',
      manufacturing_date: eventData.manufactureDate || null,
      confidence_score: confidenceNum,
      overall_confidence: confidenceNum,
      result_summary_json: {
        brand: eventData.brand,
        tonnage: eventData.tonnage,
        modelNumber: eventData.modelNumber,
        serialNumber: eventData.serialNumber,
        manufactureDate: eventData.manufactureDate
      },
      result_detail_json: eventData,
      is_saved: false
    })
    .select('id')
    .single();

  if (error) {
    console.error('Error recording scan event:', error);
    return null;
  } else {
    dispatchSessionUpdate();
    return data?.id || null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_TOKEN_KEY);
  localStorage.removeItem(REGISTERED_KEY);
  localStorage.removeItem(USER_ID_KEY);
}

export function dispatchSessionUpdate(): void {
  window.dispatchEvent(new Event('session-updated'));
}
