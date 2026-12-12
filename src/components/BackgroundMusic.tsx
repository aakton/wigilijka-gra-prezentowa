import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { readPlaylist, type PlaylistName } from "../lib/music";
import type { SlideOverride } from "../types";

export function BackgroundMusic({
  overrides,
  playlist,
  suspended,
  volume,
}: {
  overrides: Record<string, SlideOverride>;
  playlist: PlaylistName;
  suspended: boolean;
  volume: number;
}) {
  const tracks = useMemo(
    () => readPlaylist(overrides, playlist),
    [overrides, playlist],
  );
  const audio = useRef<HTMLAudioElement>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [position, setPosition] = useState({ playlist, index: 0, failed: 0 });
  const index =
    position.playlist === playlist
      ? position.index % Math.max(1, tracks.length)
      : 0;
  const url = tracks[index]?.publicUrl;

  useLayoutEffect(() => {
    if (audio.current) audio.current.volume = volume;
  }, [volume]);

  const start = () => {
    if (!audio.current || !url || suspended) return;
    void audio.current
      .play()
      .then(() => {
        setUnlocked(true);
        setNeedsGesture(false);
      })
      .catch((error) => {
        if (error?.name === "NotAllowedError") setNeedsGesture(true);
      });
  };

  useEffect(() => {
    if (suspended || (unlocked && !needsGesture)) return;
    const onGesture = (event: Event) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      )
        return;
      if (url) start();
      else setUnlocked(true);
    };
    document.addEventListener("keydown", onGesture);
    document.addEventListener("pointerdown", onGesture);
    return () => {
      document.removeEventListener("keydown", onGesture);
      document.removeEventListener("pointerdown", onGesture);
    };
  }, [url, unlocked, needsGesture, suspended]);

  useLayoutEffect(() => {
    if (suspended) audio.current?.pause();
    else if (unlocked && url) start();
  }, [url, unlocked, suspended]);

  return (
    <>
      <audio
        ref={audio}
        src={url}
        preload="auto"
        loop={tracks.length === 1}
        onEnded={() => setPosition({ playlist, index: index + 1, failed: 0 })}
        onError={() => {
          if (tracks.length < 2) return;
          const failed =
            position.playlist === playlist ? position.failed + 1 : 1;
          if (failed < tracks.length)
            setPosition({ playlist, index: index + 1, failed });
        }}
      />
      {url && (!unlocked || needsGesture) && playlist === "waiting" && (
        <button className="music-unlock" onClick={start}>
          Włącz muzykę
        </button>
      )}
    </>
  );
}
