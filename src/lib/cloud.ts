import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabase } from "./supabase";
import { CloudConfig } from "../types";

export const CLOUD_FN_URL = `${SUPABASE_URL}/functions/v1/wigilijka-cloud`;

const headers = {
  apikey: SUPABASE_PUBLISHABLE_KEY,
  Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
};

export async function fetchCloudConfig(): Promise<CloudConfig | null> {
  const res = await fetch(CLOUD_FN_URL, {
    method: "GET",
    headers,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Nie udało się pobrać konfiguracji (${res.status})`);
  }
  const data = await res.json();
  return data?.config ?? null;
}

export async function saveCloudConfig(
  nextPartial: CloudConfig,
  baseline?: CloudConfig | null,
): Promise<CloudConfig> {
  // Fetch latest first to avoid clobbering fields we didn't edit
  const current: CloudConfig = (await fetchCloudConfig()) || {};
  if (baseline !== undefined) {
    for (const key of Object.keys(nextPartial) as (keyof CloudConfig)[]) {
      if (
        JSON.stringify(current[key] ?? null) !==
        JSON.stringify(baseline?.[key] ?? null)
      ) {
        throw new Error(
          "Ktoś zmienił te dane w chmurze. Odśwież panel przed zapisem, aby nie nadpisać jego pracy.",
        );
      }
    }
  }

  const merged: CloudConfig = {
    questions:
      nextPartial.questions !== undefined
        ? nextPartial.questions
        : (current.questions ?? null),
    tracks:
      nextPartial.tracks !== undefined
        ? nextPartial.tracks
        : (current.tracks ?? null),
    slideOverrides:
      nextPartial.slideOverrides !== undefined
        ? nextPartial.slideOverrides
        : (current.slideOverrides ?? null),
    earlyWinnerLimit:
      nextPartial.earlyWinnerLimit !== undefined
        ? nextPartial.earlyWinnerLimit
        : (current.earlyWinnerLimit ?? 5),
  };

  const res = await fetch(CLOUD_FN_URL, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action: "save-config",
      ...merged,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Błąd zapisu w chmurze (${res.status})`);
  }

  const data = await res.json();
  await broadcastCloudUpdated();
  return data.config as CloudConfig;
}

export async function uploadAudioFile(file: File): Promise<{
  publicUrl: string;
  path: string;
  fileName: string;
}> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(CLOUD_FN_URL, {
    method: "POST",
    headers,
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Błąd wysyłania pliku MP3 (${res.status})`);
  }

  return res.json();
}

export async function deleteAudioFile(path: string): Promise<void> {
  if (!path) return;
  await fetch(CLOUD_FN_URL, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action: "delete-file",
      path,
    }),
  }).catch(() => {});
}

export async function broadcastCloudUpdated(): Promise<void> {
  const ch = supabase.channel("wigilijka-cloud-sync");
  await new Promise<void>((resolve) => {
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        ch.send({
          type: "broadcast",
          event: "cloud:updated",
          payload: { at: Date.now() },
        }).finally(() => {
          ch.unsubscribe();
          resolve();
        });
      }
    });
    setTimeout(resolve, 1500);
  });
}

export function subscribeCloudUpdates(onUpdate: () => void): () => void {
  const ch = supabase.channel("wigilijka-cloud-sync");
  ch.on("broadcast", { event: "cloud:updated" }, () => {
    onUpdate();
  });
  ch.subscribe();
  return () => {
    ch.unsubscribe();
  };
}
