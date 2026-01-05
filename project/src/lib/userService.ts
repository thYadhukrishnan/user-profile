import { supabase } from './supabase';

const USER_ID_KEY = 'toolbox_user_id';

export interface UserData {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  is_registered: boolean;
}

export interface RegistrationData {
  name: string;
  email: string;
  phone?: string;
}

export function getStoredUserId(): string | null {
  return localStorage.getItem(USER_ID_KEY);
}

export function setStoredUserId(userId: string): void {
  localStorage.setItem(USER_ID_KEY, userId);
}

export function clearStoredUserId(): void {
  localStorage.removeItem(USER_ID_KEY);
}

export async function findUserByEmail(email: string): Promise<UserData | null> {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, name, phone, is_registered')
    .eq('email', email.toLowerCase().trim())
    .maybeSingle();

  if (error) {
    console.error('Error finding user by email:', error);
    return null;
  }

  return data;
}

export async function findUserById(userId: string): Promise<UserData | null> {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, name, phone, is_registered')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error finding user by id:', error);
    return null;
  }

  return data;
}

export async function createUser(registration: RegistrationData): Promise<UserData | null> {
  const { data, error } = await supabase
    .from('users')
    .insert({
      name: registration.name.trim(),
      email: registration.email.toLowerCase().trim(),
      phone: registration.phone?.trim() || null,
      is_registered: true,
      registered_at: new Date().toISOString()
    })
    .select('id, email, name, phone, is_registered')
    .single();

  if (error) {
    console.error('Error creating user:', error);
    return null;
  }

  return data;
}

export async function registerUser(
  registration: RegistrationData,
  sessionDbId: string | null
): Promise<{ user: UserData; isExisting: boolean } | null> {
  const email = registration.email.toLowerCase().trim();

  let existingUser = await findUserByEmail(email);
  let isExisting = false;

  if (existingUser) {
    isExisting = true;

    await supabase
      .from('users')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', existingUser.id);
  } else {
    existingUser = await createUser(registration);
    if (!existingUser) {
      return null;
    }
  }

  setStoredUserId(existingUser.id);

  if (sessionDbId) {
    await linkSessionToUser(sessionDbId, existingUser.id);
    await linkSessionEventsToUser(sessionDbId, existingUser.id);
  }

  return { user: existingUser, isExisting };
}

export async function linkSessionToUser(sessionDbId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('anonymous_sessions')
    .update({ user_id: userId })
    .eq('id', sessionDbId);

  if (error) {
    console.error('Error linking session to user:', error);
  }
}

export async function linkSessionEventsToUser(sessionDbId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('usage_events')
    .update({ user_id: userId })
    .eq('anonymous_session_id', sessionDbId)
    .is('user_id', null);

  if (error) {
    console.error('Error linking session events to user:', error);
  }
}

export async function getUserTotalScanCount(userId: string, appId: string): Promise<number> {
  const { count, error } = await supabase
    .from('usage_events')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('app_id', appId);

  if (error) {
    console.error('Error counting user scans:', error);
    return 0;
  }

  return count || 0;
}
