export const ANSWER_WINDOW_MS = 2200;
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabase } from "./supabase";
import type { SupabaseClient } from "@supabase/supabase-js";
export const SNAPSHOT_INTERVAL_MS = 2200;
export const SKIP_ANSWER_WINDOW_MS = SNAPSHOT_INTERVAL_MS + ANSWER_WINDOW_MS;
export const QUESTION_PREPARATION_MS = 2700;
export const roomTopic = (room: string) =>
  `wigilijka-gra-${room.toUpperCase()}`;
export const inputTopic = (room: string) =>
  `wigilijka-input-${room.toUpperCase()}`;
export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));
// Only the host subscribes to this topic. A player's answer is never fanned out to 100 phones.
export function createInputChannel(
  room: string,
  client: SupabaseClient = supabase,
) {
  return client.channel(inputTopic(room), {
    config: { broadcast: { self: false, ack: true } },
  });
}
export async function postBroadcast(
  topic: string,
  event: string,
  payload: unknown,
  attempts = 4,
): Promise<void> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const response = await fetch(
        `${SUPABASE_URL}/realtime/v1/api/broadcast`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: [{ topic, event, payload, private: false }],
          }),
          signal: AbortSignal.timeout(6000),
        },
      );
      if (response.ok) return;
      if (response.status !== 429 && response.status < 500)
        throw Error(`Odrzucono wiadomość (${response.status})`);
      if (attempt === attempts - 1)
        throw Error(`Serwer chwilowo zajęty (${response.status})`);
    } catch (error) {
      if (attempt === attempts - 1) throw error;
    }
    await sleep(250 * 2 ** attempt + Math.random() * 250);
  }
}
export const sendPlayerEvent = (
  room: string,
  event: "player:join" | "player:answer",
  payload: unknown,
) => postBroadcast(inputTopic(room), event, payload);
export class SnapshotPublisher {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private lastSent = 0;
  private stopped = false;
  private sending = false;
  private dirty = false;
  constructor(
    private room: string,
    private getPayload: () => unknown,
    private onError: (e: unknown) => void = () => {},
    private publish = postBroadcast,
    private intervalMs = SNAPSHOT_INTERVAL_MS,
  ) {}
  request() {
    if (this.stopped) return;
    this.dirty = true;
    if (this.timer || this.sending) return;
    this.timer = setTimeout(
      () => {
        this.timer = undefined;
        void this.flush();
      },
      Math.max(30, this.lastSent + this.intervalMs - Date.now()),
    );
  }
  private async flush() {
    if (this.stopped) return;
    this.dirty = false;
    this.sending = true;
    this.lastSent = Date.now();
    try {
      await this.publish(roomTopic(this.room), "host:sync", this.getPayload());
    } catch (e) {
      this.onError(e);
      this.dirty = true;
    } finally {
      this.sending = false;
      if (this.dirty) this.request();
    }
  }
  stop() {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
  }
}
