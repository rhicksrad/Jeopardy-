'use client';

import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ppkboekfurojcfihtoac.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_A6UmyQRW2jcTXGERKTB8DA_-IjBCvj8';

export type RemoteTeam = { name: string; score: number; color: string; avatar: string };
export type RemoteCategory = { title: string; source: string; values: number[] };
export type RemoteOpenClue = {
  key: string;
  categoryTitle: string;
  value: number;
  dailyDouble: boolean;
  clue: string;
  revealed: boolean;
  response?: string;
  source?: string;
  resolutionNote: string;
  buzzerTeam: number | null;
  lockedOut: number[];
};

export type RemoteGameState = {
  version: 1;
  phase: 'setup' | 'game';
  game: {
    title: string;
    subtitle: string;
    chapterRange: string;
    categories: RemoteCategory[];
  };
  teams: RemoteTeam[];
  controllingTeam: number;
  used: string[];
  clueCount: number;
  openClue: RemoteOpenClue | null;
  final: {
    open: boolean;
    revealed: boolean;
    clue?: string;
    response?: string;
    source?: string;
  };
  updatedAt: string;
};

let client: SupabaseClient | null = null;

export function getSupabase() {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: 'vet-jeopardy-classroom-auth',
      },
    });
  }
  return client;
}

export async function ensureAnonymousUser() {
  const supabase = getSupabase();
  const { data: existing, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (existing.session?.user.id) return existing.session.user.id;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  if (!data.user?.id) throw new Error('Supabase did not create a classroom identity.');
  return data.user.id;
}

function randomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
}

export async function createRemoteSession(state: RemoteGameState) {
  const supabase = getSupabase();
  const hostId = await ensureAnonymousUser();
  const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const code = randomCode();
    const { error } = await supabase.from('game_sessions').insert({
      code,
      host_id: hostId,
      state,
      expires_at: expiresAt,
    });
    if (!error) return code;
    if (error.code !== '23505') throw error;
  }
  throw new Error('Could not generate a unique classroom code. Please try again.');
}

export async function updateRemoteSession(code: string, state: RemoteGameState) {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('game_sessions')
    .update({ state, expires_at: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString() })
    .eq('code', code);
  if (error) throw error;
}

export async function subscribeToRemoteSession(
  code: string,
  onState: (state: RemoteGameState) => void,
  onError: (message: string) => void,
) {
  const supabase = getSupabase();
  await ensureAnonymousUser();

  const { data, error } = await supabase
    .from('game_sessions')
    .select('state')
    .eq('code', code)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('That classroom code was not found or has expired.');
  onState(data.state as RemoteGameState);

  const channel: RealtimeChannel = supabase
    .channel(`vet-jeopardy:${code}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'game_sessions', filter: `code=eq.${code}` },
      (payload) => {
        const next = (payload.new as { state?: RemoteGameState }).state;
        if (next) onState(next);
      },
    )
    .subscribe((status, channelError) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onError(channelError?.message ?? 'The projector lost its realtime connection.');
      }
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}
