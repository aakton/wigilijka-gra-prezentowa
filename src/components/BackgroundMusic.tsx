import { useEffect, useMemo, useRef, useState } from "react";
import { readPlaylist, type PlaylistName } from "../lib/music";
import type { SlideOverride } from "../types";

export function BackgroundMusic({
  overrides,
  playlist,
  volume,
}: {
  overrides: Record<string, SlideOverride>;
  playlist: PlaylistName;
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

  useEffect(() => {
    if (audio.current) audio.current.volume = 0;
  }, []);
  const start = () => {
    if (!audio.current || !url) return;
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
    if (unlocked && !needsGesture) return;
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
  }, [url, unlocked, needsGesture]);

  useEffect(() => {
    if (unlocked && url) start();
  }, [url, unlocked]);

  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    const timer = window.setInterval(() => {
      const delta = volume - element.volume;
      element.volume =
        Math.abs(delta) < 0.008 ? volume : element.volume + delta * 0.24;
    }, 40);
    return () => window.clearInterval(timer);
  }, [volume]);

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
