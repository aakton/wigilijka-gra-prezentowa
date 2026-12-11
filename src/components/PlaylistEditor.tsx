import { useState } from "react";
import { Upload } from "lucide-react";
import { saveCloudConfig, uploadAudioFile } from "../lib/cloud";
import {
  PLAYLISTS,
  readPlaylist,
  type MusicTrack,
  type PlaylistName,
} from "../lib/music";
import type { CloudConfig, SlideOverride } from "../types";

export function PlaylistEditor({
  overrides,
  onSaved,
  baseline,
}: {
  overrides: Record<string, SlideOverride>;
  onSaved: (config: CloudConfig) => void;
  baseline: CloudConfig | null;
}) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const save = async (name: PlaylistName, tracks: MusicTrack[]) => {
    const config = await saveCloudConfig(
      {
        slideOverrides: {
          ...overrides,
          [PLAYLISTS[name].key]: { body: JSON.stringify(tracks) },
        },
      },
      baseline,
    );
    onSaved(config);
  };
  return (
    <section className="space-y-5">
      {(["waiting", "game"] as const).map((name) => {
        const { label, limit } = PLAYLISTS[name];
        const tracks = readPlaylist(overrides, name);
        return (
          <article
            key={name}
            className="rounded-2xl border border-[#E3BD78]/40 bg-[#2A0F12] p-5 space-y-3"
          >
            <h2 className="text-xl font-bold text-[#E3BD78]">
              {label}{" "}
              <small>
                {tracks.length}/{limit}
              </small>
            </h2>
            <p>
              Utwory odtwarzają się po kolei i zapętlają na ekranie
              prowadzącego.
            </p>
            <label className="flex items-center gap-3">
              <Upload size={19} /> Dodaj MP3
              <input
                type="file"
                accept=".mp3,audio/mpeg"
                multiple
                disabled={busy || tracks.length >= limit}
                onChange={async (event) => {
                  const files = Array.from(event.target.files ?? []);
                  event.target.value = "";
                  if (!files.length) return;
                  if (tracks.length + files.length > limit) {
                    setNotice(
                      `Na tej liście zostało ${limit - tracks.length} miejsc.`,
                    );
                    return;
                  }
                  if (
                    files.some(
                      (file) =>
                        !/\.mp3$/i.test(file.name) ||
                        file.size > 25 * 1024 * 1024,
                    )
                  ) {
                    setNotice("Wybierz pliki MP3 o rozmiarze do 25 MB każdy.");
                    return;
                  }
                  setBusy(true);
                  setNotice("Wgrywam muzykę…");
                  const uploaded: MusicTrack[] = [];
                  try {
                    for (const file of files)
                      uploaded.push(await uploadAudioFile(file));
                    await save(name, [...tracks, ...uploaded]);
                    setNotice("Lista zapisana w chmurze.");
                  } catch (error) {
                    setNotice(String(error));
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </label>
            {tracks.map((track, index) => (
              <div
                key={track.path}
                className="flex flex-wrap gap-3 items-center py-2 border-t border-[#E3BD78]/20"
              >
                <span className="flex-1">
                  {index + 1}. {track.fileName}
                </span>
                <audio controls preload="none" src={track.publicUrl} />
                <button
                  type="button"
                  className="rounded-lg border px-3 py-1"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await save(
                        name,
                        tracks.filter((item) => item.path !== track.path),
                      );
                      setNotice("Usunięto z listy.");
                    } catch (error) {
                      setNotice(String(error));
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Usuń z listy
                </button>
              </div>
            ))}
          </article>
        );
      })}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}
