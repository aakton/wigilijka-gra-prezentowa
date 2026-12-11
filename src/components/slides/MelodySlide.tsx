import { usePresentation } from "../../lib/presentation";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useIsPresent } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Disc3,
  Eye,
  Music2,
  Pause,
  Play,
  Settings2,
  SkipForward,
  Volume2,
} from "lucide-react";
import { MelodyTrack } from "../../types";

export interface MelodyNavigation {
  advance: () => boolean;
  back: () => boolean;
}

interface MelodySlideProps {
  subStep: number; // 0 = splash, 1 = active round player
  tracks: MelodyTrack[];
  onNextStep: () => void;
  onOpenTrackManager: () => void;
  onPlaybackChange: (playing: boolean) => void;
  registerNavigation: (navigation: MelodyNavigation | null) => void;
}

export const MelodySlide: React.FC<MelodySlideProps> = ({
  subStep,
  tracks,
  onNextStep,
  onOpenTrackManager,
  onPlaybackChange,
  registerNavigation,
}) => {
  const { shortcutsEnabled } = usePresentation();
  const isPresent = useIsPresent();
  const [audioError, setAudioError] = useState("");
  const [roundIdx, setRoundIdx] = useState(0);
  const [roundTracks, setRoundTracks] = useState(tracks);
  const [revealed, setRevealed] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const playAttempt = useRef(0);
  const currentTrack = roundTracks[roundIdx];

  useEffect(() => {
    onPlaybackChange(
      isPresent && subStep === 1 && (playingAudio || !currentTrack?.audioUrl),
    );
    return () => onPlaybackChange(false);
  }, [playingAudio, onPlaybackChange, isPresent, subStep, currentTrack]);

  useLayoutEffect(() => {
    const audio = audioRef.current;
    if (!isPresent || subStep !== 1) return;
    return () => {
      playAttempt.current++;
      audio?.pause();
    };
  }, [isPresent, subStep]);

  const pauseAudio = () => {
    playAttempt.current++;
    audioRef.current?.pause();
    setPlayingAudio(false);
  };

  const playAudio = (audio: HTMLAudioElement) => {
    const attempt = ++playAttempt.current;
    setAudioError("");
    setPlayingAudio(true);
    void audio.play().catch(() => {
      if (attempt !== playAttempt.current) return;
      setPlayingAudio(false);
      setAudioError(
        "Nie można odtworzyć pliku. Sprawdź MP3 lub naciśnij P, aby ponowić.",
      );
    });
  };

  const loadTrack = (track: MelodyTrack | undefined) => {
    pauseAudio();
    setAudioError("");

    const audio = audioRef.current;
    if (!audio || !track?.audioUrl) return;

    audio.onloadedmetadata = () => {
      if (track.startMode !== "Od środka") return;
      const start = track.startSeconds || 35;
      audio.currentTime = start < audio.duration ? start : 0;
    };
    audio.src = track.audioUrl;
    // Keep play() inside the original click or clicker key event.
    playAudio(audio);
  };

  const beginRound = (index: number, track: MelodyTrack | undefined) => {
    setRoundIdx(index);
    setRevealed(false);
    loadTrack(track);
  };

  const startGame = () => {
    setRoundTracks(tracks);
    beginRound(0, tracks[0]);
    onNextStep();
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.audioUrl) return;
    if (!audio.paused) pauseAudio();
    else if (audio.error || audio.ended) loadTrack(currentTrack);
    else playAudio(audio);
  };

  const handleReveal = () => {
    pauseAudio();
    setAudioError("");
    setRevealed(true);
    confetti({
      particleCount: 45,
      spread: 70,
      origin: { y: 0.65 },
      colors: ["#E3BD78", "#F4EAD6", "#B8452F"],
    });
  };

  const nextRound = () => {
    if (roundIdx < roundTracks.length - 1) {
      beginRound(roundIdx + 1, roundTracks[roundIdx + 1]);
      return true;
    }
    return false;
  };

  useLayoutEffect(() => {
    if (!isPresent) return;
    registerNavigation({
      advance: () => {
        if (subStep === 0) {
          startGame();
          return true;
        }
        if (!revealed) {
          handleReveal();
          return true;
        }
        return nextRound();
      },
      back: () => {
        if (roundIdx === 0) {
          pauseAudio();
          return false;
        }
        beginRound(roundIdx - 1, roundTracks[roundIdx - 1]);
        return true;
      },
    });
    return () => registerNavigation(null);
  });
  useEffect(() => {
    if (!isPresent || subStep !== 1 || !shortcutsEnabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      if (e.key.toLowerCase() === "p") {
        e.preventDefault();
        togglePlay();
      }
      if (e.key.toLowerCase() === "o") {
        e.preventDefault();
        handleReveal();
      }
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        nextRound();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const stage =
    subStep === 0 ? (
      <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-full bg-[#E3BD78] px-5 py-1.5 text-sm font-extrabold tracking-[0.22em] text-[#241012] uppercase"
        >
          MINIGIERKA #2 • 5 MINUT
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="font-display text-5xl sm:text-6xl md:text-8xl font-extrabold text-[#F4EAD6]"
        >
          JAKA TO <span className="text-[#E3BD78]">MELODIA?</span>
        </motion.h2>

        <div className="mt-8 grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: "🎵",
              title: "SŁUCHASZ HITA",
              text: "Puszczamy kawałek od początku albo ze środka!",
            },
            {
              icon: "🔔",
              title: "SPRINT + DZWONEK",
              text: "Kto pierwszy dobiegnie i zadzwoni — odpowiada!",
            },
            {
              icon: "⭐",
              title: "PODWÓJNY BONUS",
              text: "Znasz tytuł I wykonawcę? Zgarniasz ekstra prezent!",
            },
          ].map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + idx * 0.12 }}
              className="rounded-3xl border-2 border-[#E3BD78]/45 bg-[#14231E]/85 p-6 shadow-2xl backdrop-blur-md"
            >
              <div className="text-5xl mb-3">{item.icon}</div>
              <div className="font-display text-xl font-extrabold text-[#E3BD78]">
                {item.title}
              </div>
              <div className="mt-1.5 text-base font-medium text-[#F4EAD6]/85">
                {item.text}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="organizer-control mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={startGame}
            className="flex items-center gap-3 rounded-2xl bg-[#E3BD78] px-8 py-4 text-xl font-extrabold text-[#241012] shadow-xl hover:bg-[#F4EAD6] transition cursor-pointer"
          >
            <Play className="h-6 w-6 fill-current" /> ZACZYNAMY RUNDY (lub
            pilotem →)
          </button>
          <button
            onClick={onOpenTrackManager}
            className="flex items-center gap-2 rounded-2xl border-2 border-[#E3BD78]/50 bg-[#2A0F12]/80 px-5 py-4 text-base font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] transition cursor-pointer"
          >
            <Settings2 className="h-5 w-5 text-[#E3BD78]" /> Wgraj własne MP3 /
            Edytuj
          </button>
        </div>
      </div>
    ) : (
      <div className="flex h-full w-full flex-col items-center justify-center px-6 md:px-12">
        <div className="w-full max-w-4xl rounded-[2.5rem] border-2 border-[#E3BD78]/60 bg-[#2A0F12]/85 p-8 md:p-12 text-center shadow-2xl backdrop-blur-xl">
          {/* Top bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-[#E3BD78] px-4 py-1 font-mono-num text-sm font-extrabold text-[#241012]">
              RUNDA {roundIdx + 1} / {roundTracks.length}
            </span>
            <span className="rounded-full border border-[#E3BD78]/40 bg-[#1F4A3A] px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-[#F4EAD6]">
              {currentTrack?.startMode === "Od środka"
                ? `⚡ Od środka (${currentTrack.startSeconds}s)`
                : "🎵 Od początku"}
            </span>
            <button
              onClick={onOpenTrackManager}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EAD6]/25 px-3 py-1 text-xs font-bold text-[#F4EAD6]/80 hover:bg-[#4A1D1F] cursor-pointer"
            >
              <Settings2 className="h-3.5 w-3.5 text-[#E3BD78]" /> Pliki MP3
            </button>
          </div>

          {/* Spinning Vinyl & Equalizer */}
          <div className="my-4 flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="flex h-40 w-40 md:h-48 md:w-48 items-center justify-center rounded-full border-4 border-[#E3BD78] bg-[#1C0B0D] shadow-[0_0_50px_rgba(227,189,120,0.3)]"
              >
                <Disc3 className="h-32 w-32 text-[#4A1D1F]" />
                <div className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-[#E3BD78] text-[#241012]">
                  <Music2 className="h-7 w-7" />
                </div>
              </motion.div>
            </div>

            {/* Animated Sound Bars */}
            <div className="mt-6 flex h-12 items-end justify-center gap-1.5">
              {Array.from({ length: 18 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: ["18%", `${45 + ((i * 23) % 55)}%`, "22%"],
                  }}
                  transition={{
                    duration: 0.45 + (i % 5) * 0.12,
                    repeat: Infinity,
                    repeatType: "reverse",
                  }}
                  className="w-2.5 rounded-full bg-gradient-to-t from-[#B07A32] to-[#E3BD78]"
                />
              ))}
            </div>
          </div>

          {/* Mystery vs Revealed Title */}
          <div className="mt-6 min-h-[115px] flex flex-col items-center justify-center">
            {revealed ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-3xl border-2 border-[#E3BD78] bg-[#1F4A3A]/90 px-8 py-5 shadow-xl"
              >
                <div className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#E3BD78]">
                  ODPOWIEDŹ (+BONUS ZA WYKONAWCĘ!)
                </div>
                <div className="font-display text-3xl md:text-5xl font-extrabold text-[#F4EAD6] mt-1">
                  {currentTrack?.title}
                </div>
                <div className="text-xl font-bold text-[#E3BD78] mt-1">
                  {currentTrack?.artist}
                </div>
              </motion.div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#E3BD78]/45 bg-[#1C0B0D]/60 px-8 py-5">
                <div className="font-display text-3xl md:text-4xl font-extrabold text-[#E3BD78]">
                  ❓ CO TO ZA UTWÓR?
                </div>
                <div className="melody-mystery-help mt-2 text-base text-[#F4EAD6]/75">
                  {currentTrack?.audioUrl
                    ? `Wgrany plik: ${currentTrack.fileName}`
                    : "Tryb DJ / Spotify — puść muzykę i obserwuj, kto pierwszy biegnie po dzwonek!"}
                </div>
              </div>
            )}
          </div>

          {audioError && (
            <p className="organizer-only text-[#E3BD78] text-sm" role="status">
              {audioError}
            </p>
          )}
          {/* Controls */}
          <div className="organizer-control mt-8 flex flex-wrap items-center justify-center gap-3">
            {currentTrack?.audioUrl && (
              <button
                onClick={togglePlay}
                className="flex items-center gap-2.5 rounded-2xl bg-[#E3BD78] px-6 py-3.5 text-lg font-extrabold text-[#241012] shadow-lg hover:bg-[#F4EAD6] transition cursor-pointer"
              >
                {playingAudio ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Volume2 className="h-5 w-5" />
                )}
                {playingAudio ? "Zatrzymaj MP3" : "Puść MP3"}
              </button>
            )}

            {!revealed && (
              <button
                onClick={handleReveal}
                className="flex items-center gap-2 rounded-2xl border-2 border-[#E3BD78] bg-[#1F4A3A] px-6 py-3.5 text-lg font-extrabold text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] transition cursor-pointer"
              >
                <Eye className="h-5 w-5" /> Odkryj odpowiedź
              </button>
            )}

            {roundIdx < roundTracks.length - 1 && (
              <button
                onClick={nextRound}
                className="flex items-center gap-2 rounded-2xl border border-[#F4EAD6]/30 bg-[#4A1D1F] px-6 py-3.5 text-lg font-bold text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] transition cursor-pointer"
              >
                Następna runda <SkipForward className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );

  return (
    <>
      <audio
        ref={audioRef}
        onEnded={() => setPlayingAudio(false)}
        onError={() => {
          setPlayingAudio(false);
          setAudioError("Plik audio jest niedostępny. Sprawdź utwór w panelu.");
        }}
      />
      {stage}
    </>
  );
};
