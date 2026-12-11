import type { SlideOverride } from "../types";

export type PlaylistName = "waiting" | "game";
export interface MusicTrack {
  path: string;
  publicUrl: string;
  fileName: string;
}
export const PLAYLISTS = {
  waiting: { key: "__music_waiting", limit: 5, label: "Ekran oczekiwania" },
  game: { key: "__music_game", limit: 15, label: "Muzyka w trakcie gry" },
} as const;

export function readPlaylist(
  overrides: Record<string, SlideOverride>,
  name: PlaylistName,
): MusicTrack[] {
  try {
    const tracks: unknown = JSON.parse(
      overrides[PLAYLISTS[name].key]?.body || "[]",
    );
    if (!Array.isArray(tracks)) return [];
    return tracks
      .filter(
        (track) =>
          track &&
          typeof track.path === "string" &&
          typeof track.publicUrl === "string" &&
          typeof track.fileName === "string",
      )
      .slice(0, PLAYLISTS[name].limit);
  } catch {
    return [];
  }
}
