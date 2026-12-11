import {
  createClient,
  RealtimeChannel,
  SupabaseClient,
} from "@supabase/supabase-js";

export const SUPABASE_URL = "https://wbknnybqguivfgzgviuq.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_Dar0r2z4QsRr-wOhBkSGvA_FqLOBRG1";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 20,
    },
  },
});

export function createRoomChannel(
  roomCode: string,
  client: SupabaseClient = supabase,
): RealtimeChannel {
  return client.channel(`wigilijka-gra-${roomCode.toUpperCase()}`, {
    config: {
      broadcast: { self: false },
    },
  });
}
