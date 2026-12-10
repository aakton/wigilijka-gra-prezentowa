import React, { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  ExternalLink,
  Loader2,
  Megaphone,
  Music2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_MELODY_TRACKS,
  DEFAULT_QUIZ_QUESTIONS,
  SLIDES,
} from '../data/gameData';
import {
  deleteAudioFile,
  fetchCloudConfig,
  saveCloudConfig,
  uploadAudioFile,
} from '../lib/cloud';
import { MelodyTrack, QuizQuestion, SlideOverride } from '../types';
import { StarGlyph } from './CustomArt';

type Tab = 'tracks' | 'quiz' | 'slides';

export const OrganizerEditor: React.FC = () => {
  const [tab, setTab] = useState<Tab>('tracks');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [tracks, setTracks] = useState<MelodyTrack[]>(DEFAULT_MELODY_TRACKS);
  const [questions, setQuestions] = useState<QuizQuestion[]>(DEFAULT_QUIZ_QUESTIONS);
  const [slideOverrides, setSlideOverrides] = useState<Record<string, SlideOverride>>({});
  const [earlyWinnerLimit, setEarlyWinnerLimit] = useState<number>(5);
  const [updatedAt, setUpdatedAt] = useState<string | undefined>();

  const loadFromCloud = async () => {
    setLoading(true);
    setError(null);
    try {
      const cfg = await fetchCloudConfig();
      if (cfg) {
        if (cfg.tracks && cfg.tracks.length > 0) setTracks(cfg.tracks);
        if (cfg.questions && cfg.questions.length > 0) setQuestions(cfg.questions);
        if (cfg.slideOverrides) setSlideOverrides(cfg.slideOverrides);
        if (cfg.earlyWinnerLimit) setEarlyWinnerLimit(cfg.earlyWinnerLimit);
        setUpdatedAt(cfg.updatedAt);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się wczytać danych z chmury');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFromCloud();
  }, []);

  const handleSaveAll = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await saveCloudConfig({
        tracks,
        questions,
        slideOverrides,
        earlyWinnerLimit,
      });
      setUpdatedAt(res.updatedAt);
      setSavedNotice('Zapisano w chmurze! Ekran prowadzącego zaktualizował się na żywo.');
      setTimeout(() => setSavedNotice(null), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd zapisu w chmurze');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);
    try {
      const added: MelodyTrack[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const uploaded = await uploadAudioFile(file);
        added.push({
          id: `mp3-${Date.now()}-${i}`,
          title: file.name.replace(/\.[^/.]+$/, ''),
          artist: 'Wykonawca',
          hint: '',
          startMode: (tracks.length + i) % 2 === 1 ? 'Od środka' : 'Od początku',
          startSeconds: 40,
          audioUrl: uploaded.publicUrl,
          storagePath: uploaded.path,
          fileName: uploaded.fileName,
        });
      }
      const nextTracks = [...tracks, ...added];
      setTracks(nextTracks);
      // Auto-save right after upload so nothing gets lost!
      const res = await saveCloudConfig({ tracks: nextTracks });
      setUpdatedAt(res.updatedAt);
      setSavedNotice(`Wgrano ${added.length} plik(i) MP3 do chmury!`);
      setTimeout(() => setSavedNotice(null), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd wysyłania MP3');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const editableSlides = SLIDES.filter((s) => s.kind === 'komunikat' || s.kind === 'intro' || s.kind === 'finale');
  const stageUrl = `${window.location.origin}${window.location.pathname}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1C0B0D] via-[#2A0F12] to-[#14231E] text-[#F4EAD6] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[#E3BD78]/30 bg-[#1C0B0D]/90 px-4 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <StarGlyph className="h-8 w-8" />
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#E3BD78]">
                Panel Współorganizatora (Chmura)
              </h1>
              <p className="text-xs text-[#F4EAD6]/70">
                Dodawaj MP3, edytuj pytania i komunikaty — wszystko synchronizuje się z ekranem głównym.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadFromCloud}
              className="flex items-center gap-1.5 rounded-xl border border-[#E3BD78]/40 bg-[#2A0F12] px-3 py-2 text-xs font-bold hover:bg-[#4A1D1F] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#E3BD78] ${loading ? 'animate-spin' : ''}`} />
              Odśwież
            </button>
            <a
              href={stageUrl}
              className="flex items-center gap-1.5 rounded-xl border border-[#E3BD78]/40 bg-[#1F4A3A] px-3 py-2 text-xs font-bold hover:bg-[#E3BD78] hover:text-[#241012]"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Ekran LED
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6">
        {/* Notifications */}
        {error && (
          <div className="mb-4 rounded-2xl border border-[#B8452F] bg-[#B8452F]/25 px-4 py-3 text-sm font-bold">
            {error}
          </div>
        )}
        {savedNotice && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-[#E3BD78] bg-[#1F4A3A] px-4 py-3 text-sm font-bold text-[#F4EAD6] shadow-lg">
            <Check className="h-4 w-4 text-[#E3BD78]" /> {savedNotice}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 grid grid-cols-3 gap-2 rounded-2xl border border-[#E3BD78]/35 bg-[#1C0B0D]/80 p-1.5">
          <button
            onClick={() => setTab('tracks')}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              tab === 'tracks' ? 'bg-[#E3BD78] text-[#241012]' : 'text-[#F4EAD6]/75 hover:text-[#F4EAD6]'
            }`}
          >
            <Music2 className="h-4 w-4" /> Utwory MP3 ({tracks.length})
          </button>
          <button
            onClick={() => setTab('quiz')}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              tab === 'quiz' ? 'bg-[#E3BD78] text-[#241012]' : 'text-[#F4EAD6]/75 hover:text-[#F4EAD6]'
            }`}
          >
            ❓ Quiz ({questions.length})
          </button>
          <button
            onClick={() => setTab('slides')}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              tab === 'slides' ? 'bg-[#E3BD78] text-[#241012]' : 'text-[#F4EAD6]/75 hover:text-[#F4EAD6]'
            }`}
          >
            <Megaphone className="h-4 w-4" /> Komunikaty
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#E3BD78]">
            <Loader2 className="h-10 w-10 animate-spin mb-3" />
            <span className="text-sm font-bold">Ładowanie konfiguracji z chmury...</span>
          </div>
        ) : (
          <>
            {/* Tab 1: Tracks */}
            {tab === 'tracks' && (
              <div className="space-y-4">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#E3BD78]/65 bg-[#1F4A3A]/55 p-5 text-center text-sm font-extrabold text-[#F4EAD6] hover:bg-[#1F4A3A] transition">
                  {uploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin text-[#E3BD78]" /> Wysyłanie MP3 do Supabase Storage...
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-[#E3BD78]" /> Wybierz i wgraj pliki MP3 z telefonu lub komputera
                    </>
                  )}
                  <input
                    type="file"
                    accept="audio/*"
                    multiple
                    disabled={uploading}
                    className="hidden"
                    onChange={handleUploadFiles}
                  />
                </label>

                {tracks.map((t, idx) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-[#E3BD78]/35 bg-[#2A0F12]/90 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-xs font-extrabold text-[#E3BD78]">
                        RUNDA #{idx + 1}
                      </span>
                      <input
                        type="text"
                        value={t.title}
                        onChange={(e) =>
                          setTracks((p) =>
                            p.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                          )
                        }
                        placeholder="Tytuł"
                        className="flex-1 min-w-[140px] rounded-xl bg-[#1C0B0D] px-3 py-2 text-sm font-bold"
                      />
                      <input
                        type="text"
                        value={t.artist}
                        onChange={(e) =>
                          setTracks((p) =>
                            p.map((x, i) => (i === idx ? { ...x, artist: e.target.value } : x))
                          )
                        }
                        placeholder="Wykonawca"
                        className="flex-1 min-w-[140px] rounded-xl bg-[#1C0B0D] px-3 py-2 text-sm text-[#E3BD78]"
                      />
                      <button
                        onClick={() => {
                          setTracks((p) => p.filter((_, i) => i !== idx));
                          if (t.storagePath) deleteAudioFile(t.storagePath);
                        }}
                        className="rounded-xl p-2 text-[#B8452F] hover:bg-[#1C0B0D] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <select
                        value={t.startMode}
                        onChange={(e) =>
                          setTracks((p) =>
                            p.map((x, i) =>
                              i === idx
                                ? { ...x, startMode: e.target.value as 'Od początku' | 'Od środka' }
                                : x
                            )
                          )
                        }
                        className="rounded-lg bg-[#1C0B0D] px-2.5 py-1.5 font-bold"
                      >
                        <option value="Od początku">Od początku</option>
                        <option value="Od środka">Od środka</option>
                      </select>

                      {t.startMode === 'Od środka' && (
                        <label className="flex items-center gap-1.5">
                          Start (sek):
                          <input
                            type="number"
                            min={0}
                            max={300}
                            value={t.startSeconds}
                            onChange={(e) =>
                              setTracks((p) =>
                                p.map((x, i) =>
                                  i === idx ? { ...x, startSeconds: Number(e.target.value) } : x
                                )
                              )
                            }
                            className="w-16 rounded-lg bg-[#1C0B0D] px-2 py-1 font-mono-num text-[#E3BD78]"
                          />
                        </label>
                      )}

                      {t.audioUrl ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-emerald-400">☁️ {t.fileName || 'MP3 w chmurze'}</span>
                          <audio controls src={t.audioUrl} className="h-8 max-w-[220px]" />
                        </div>
                      ) : (
                        <span className="text-[#F4EAD6]/50">Tryb Spotify / bez pliku</span>
                      )}
                    </div>
                  </div>
                ))}

                <button
                  onClick={() =>
                    setTracks((p) => [
                      ...p,
                      {
                        id: `m-${Date.now()}`,
                        title: 'Nowa piosenka',
                        artist: 'Wykonawca',
                        hint: '',
                        startMode: 'Od początku',
                        startSeconds: 0,
                      },
                    ])
                  }
                  className="flex items-center gap-2 rounded-xl border border-[#E3BD78]/50 bg-[#1F4A3A] px-4 py-2.5 text-sm font-bold hover:bg-[#E3BD78] hover:text-[#241012] cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Dodaj rundę bez pliku (Spotify)
                </button>
              </div>
            )}

            {/* Tab 2: Quiz Questions */}
            {tab === 'quiz' && (
              <div className="space-y-4">
                {questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-[#E3BD78]/35 bg-[#2A0F12]/90 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-extrabold text-[#E3BD78]">
                        PYTANIE #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <select
                          value={q.category}
                          onChange={(e) =>
                            setQuestions((prev) =>
                              prev.map((x, i) =>
                                i === idx
                                  ? { ...x, category: e.target.value as QuizQuestion['category'] }
                                  : x
                              )
                            )
                          }
                          className="rounded-lg bg-[#1C0B0D] px-2.5 py-1 text-xs font-bold"
                        >
                          <option value="Młodzież">Młodzież</option>
                          <option value="Wigilijka">Wigilijka</option>
                          <option value="Trudne (dla starszych)">Trudne (dla starszych)</option>
                        </select>
                        <select
                          value={q.timeSeconds}
                          onChange={(e) =>
                            setQuestions((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, timeSeconds: Number(e.target.value) } : x
                              )
                            )
                          }
                          className="rounded-lg bg-[#1C0B0D] px-2.5 py-1 font-mono-num text-xs font-bold text-[#E3BD78]"
                        >
                          {[5, 7, 8, 10, 12, 15].map((s) => (
                            <option key={s} value={s}>
                              {s} sek
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => setQuestions((p) => p.filter((_, i) => i !== idx))}
                          className="rounded-lg p-1.5 text-[#B8452F] hover:bg-[#1C0B0D] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={q.question}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, question: e.target.value } : x))
                        )
                      }
                      className="w-full rounded-xl bg-[#1C0B0D] px-3 py-2.5 text-sm font-bold"
                    />

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`ed-correct-${q.id}`}
                            checked={q.correctIndex === oIdx}
                            onChange={() =>
                              setQuestions((prev) =>
                                prev.map((x, i) =>
                                  i === idx
                                    ? { ...x, correctIndex: oIdx as 0 | 1 | 2 | 3 }
                                    : x
                                )
                              )
                            }
                            className="accent-[#E3BD78]"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) =>
                              setQuestions((prev) =>
                                prev.map((x, i) => {
                                  if (i !== idx) return x;
                                  const next = [...x.options] as [string, string, string, string];
                                  next[oIdx] = e.target.value;
                                  return { ...x, options: next };
                                })
                              )
                            }
                            className={`w-full rounded-xl border px-3 py-2 text-xs font-semibold ${
                              q.correctIndex === oIdx
                                ? 'border-[#E3BD78] bg-[#1F4A3A]/70'
                                : 'border-[#F4EAD6]/15 bg-[#1C0B0D]'
                            }`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  onClick={() =>
                    setQuestions((p) => [
                      ...p,
                      {
                        id: `q-${Date.now()}`,
                        category: 'Młodzież',
                        question: 'Nowe pytanie...',
                        options: ['Opcja A', 'Opcja B', 'Opcja C', 'Opcja D'],
                        correctIndex: 0,
                        timeSeconds: 8,
                      },
                    ])
                  }
                  className="flex items-center gap-2 rounded-xl border border-[#E3BD78]/50 bg-[#1F4A3A] px-4 py-2.5 text-sm font-bold hover:bg-[#E3BD78] hover:text-[#241012] cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Dodaj pytanie
                </button>
              </div>
            )}

            {/* Tab 3: Komunikaty & Settings */}
            {tab === 'slides' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3BD78]/40 bg-[#2A0F12]/90 p-4">
                  <span className="text-sm font-bold">
                    Ilu pierwszych skanujących QR wygrywa „Szybkie Palce”?
                  </span>
                  <div className="flex gap-2">
                    {[3, 5, 8, 10].map((n) => (
                      <button
                        key={n}
                        onClick={() => setEarlyWinnerLimit(n)}
                        className={`rounded-xl px-3 py-1.5 font-mono-num text-xs font-extrabold cursor-pointer ${
                          earlyWinnerLimit === n
                            ? 'bg-[#E3BD78] text-[#241012]'
                            : 'border border-[#E3BD78]/30 bg-[#1C0B0D]'
                        }`}
                      >
                        Top {n}
                      </button>
                    ))}
                  </div>
                </div>

                {editableSlides.map((s) => {
                  const ov = slideOverrides[s.id] || {};
                  return (
                    <div
                      key={s.id}
                      className="rounded-2xl border border-[#E3BD78]/35 bg-[#2A0F12]/90 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-num text-xs font-extrabold text-[#E3BD78]">
                          {s.orderNumber ? `#${s.orderNumber} • ` : ''}
                          {s.badge}
                        </span>
                        {s.durationSeconds !== undefined && (
                          <label className="flex items-center gap-1.5 text-xs">
                            Czas (sek):
                            <input
                              type="number"
                              min={5}
                              max={600}
                              value={ov.durationSeconds ?? s.durationSeconds}
                              onChange={(e) =>
                                setSlideOverrides((prev) => ({
                                  ...prev,
                                  [s.id]: {
                                    ...prev[s.id],
                                    durationSeconds: Number(e.target.value),
                                  },
                                }))
                              }
                              className="w-16 rounded-lg bg-[#1C0B0D] px-2 py-1 font-mono-num text-[#E3BD78]"
                            />
                          </label>
                        )}
                      </div>

                      <input
                        type="text"
                        value={ov.title ?? s.title}
                        onChange={(e) =>
                          setSlideOverrides((prev) => ({
                            ...prev,
                            [s.id]: { ...prev[s.id], title: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl bg-[#1C0B0D] px-3 py-2 text-sm font-extrabold text-[#E3BD78]"
                      />
                      <textarea
                        rows={2}
                        value={ov.body ?? s.body}
                        onChange={(e) =>
                          setSlideOverrides((prev) => ({
                            ...prev,
                            [s.id]: { ...prev[s.id], body: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl bg-[#1C0B0D] px-3 py-2 text-sm"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Sticky Save Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E3BD78]/35 bg-[#1C0B0D]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <span className="text-xs text-[#F4EAD6]/65">
            {updatedAt
              ? `Ostatni zapis w chmurze: ${new Date(updatedAt).toLocaleString('pl-PL')}`
              : 'Jeszcze niezapisane zmiany'}
          </span>
          <button
            onClick={handleSaveAll}
            disabled={saving || uploading}
            className="flex items-center gap-2 rounded-2xl bg-[#E3BD78] px-6 py-3 text-sm font-extrabold text-[#241012] shadow-xl hover:bg-[#F4EAD6] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Cloud className="h-4 w-4" />}
            {saving ? 'Zapisywanie...' : 'Zapisz wszystko w chmurze'}
          </button>
        </div>
      </div>
    </div>
  );
};
