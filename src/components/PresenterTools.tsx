import React, { useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { BONUS_KOMUNIKATY, DEFAULT_MELODY_TRACKS, DEFAULT_QUIZ_QUESTIONS } from '../data/gameData';
import { deleteAudioFile, saveCloudConfig, uploadAudioFile } from '../lib/cloud';
import { MelodyTrack, QuizQuestion, SlideItem } from '../types';

interface SlideGridModalProps {
  slides: SlideItem[];
  currentIndex: number;
  earlyWinnerLimit: number;
  roomCode: string;
  editorUrl: string;
  cloudUpdatedAt?: string;
  onSelectSlide: (index: number) => void;
  onLaunchBonus: (slide: SlideItem) => void;
  onChangeEarlyLimit: (n: number) => void;
  onRegenerateRoom: () => void;
  onSyncFromCloud: () => Promise<void>;
  onOpenQuizEditor: () => void;
  onOpenTrackManager: () => void;
  onClose: () => void;
}

export const SlideGridModal: React.FC<SlideGridModalProps> = ({
  slides,
  currentIndex,
  earlyWinnerLimit,
  roomCode,
  editorUrl,
  cloudUpdatedAt,
  onSelectSlide,
  onLaunchBonus,
  onChangeEarlyLimit,
  onRegenerateRoom,
  onSyncFromCloud,
  onOpenQuizEditor,
  onOpenTrackManager,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const copyEditorLink = () => {
    navigator.clipboard.writeText(editorUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await onSyncFromCloud();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C0B0D]/90 p-4 backdrop-blur-md">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col rounded-3xl border-2 border-[#E3BD78]/60 bg-[#2A0F12] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#E3BD78]/25 pb-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#E3BD78]">
              Panel Prowadzącego & Skok do Slajdu
            </h2>
            <p className="text-xs text-[#F4EAD6]/70">
              Skróty: Strzałki/PageDown = dalej • F = pełny ekran • B / . = pauza • M = wycisz dźwięki • G = ten panel
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-[#F4EAD6]/25 p-2 text-[#F4EAD6] hover:bg-[#B8452F] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto space-y-5 pr-1">
          {/* Cloud Collaboration Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3BD78]/50 bg-[#1F4A3A]/55 p-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#E3BD78]">
                <Cloud className="h-4 w-4" /> Współpraca w chmurze (MP3, Quiz, Komunikaty)
              </div>
              <p className="text-xs text-[#F4EAD6]/80 mt-0.5">
                Wyślij link zespołowi — każdy może z domu dodać utwory MP3 i zmienić pytania, a tutaj zaktualizują się na żywo.
                {cloudUpdatedAt && (
                  <span className="ml-2 text-[#E3BD78]/90">
                    (Ostatni zapis: {new Date(cloudUpdatedAt).toLocaleTimeString('pl-PL')})
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={copyEditorLink}
                className="flex items-center gap-1.5 rounded-xl bg-[#E3BD78] px-3.5 py-2 text-xs font-extrabold text-[#241012] hover:bg-[#F4EAD6] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Skopiowano link!' : 'Kopiuj link dla ekipy (?editor=1)'}
              </button>
              <a
                href={editorUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 rounded-xl border border-[#E3BD78]/40 bg-[#2A0F12] px-3 py-2 text-xs font-bold text-[#F4EAD6] hover:bg-[#4A1D1F]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#E3BD78]" /> Otwórz edytor
              </a>
              <button
                onClick={handleSync}
                className="flex items-center gap-1.5 rounded-xl border border-[#E3BD78]/40 bg-[#1C0B0D] px-3 py-2 text-xs font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-[#E3BD78] ${syncing ? 'animate-spin' : ''}`} />
                Odśwież
              </button>
            </div>
          </div>

          {/* Quick Editors & Room settings */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E3BD78]/30 bg-[#1C0B0D]/70 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-bold text-[#F4EAD6]">Kod pokoju QR:</span>
              <span className="rounded-lg bg-[#E3BD78] px-3 py-1 font-mono-num text-sm font-extrabold text-[#241012]">
                {roomCode}
              </span>
              <button
                onClick={onRegenerateRoom}
                className="flex items-center gap-1 rounded-lg border border-[#E3BD78]/40 px-3 py-1 text-xs font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Nowy pokój
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenTrackManager();
                }}
                className="rounded-lg border border-[#E3BD78]/40 bg-[#4A1D1F] px-3 py-1 text-xs font-bold text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] cursor-pointer"
              >
                🎵 Edytuj utwory MP3
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenQuizEditor();
                }}
                className="rounded-lg border border-[#E3BD78]/40 bg-[#4A1D1F] px-3 py-1 text-xs font-bold text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] cursor-pointer"
              >
                ❓ Edytuj Quiz
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#F4EAD6]">Szybkie Palce (bonus QR):</span>
              {[3, 5, 8, 10].map((n) => (
                <button
                  key={n}
                  onClick={() => onChangeEarlyLimit(n)}
                  className={`rounded-lg px-2.5 py-1 font-mono-num text-xs font-extrabold cursor-pointer ${
                    earlyWinnerLimit === n
                      ? 'bg-[#E3BD78] text-[#241012]'
                      : 'border border-[#E3BD78]/30 text-[#F4EAD6]'
                  }`}
                >
                  Top {n}
                </button>
              ))}
            </div>
          </div>

          {/* Bonus Komunikaty from page 5 */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#E3BD78]">
              <Zap className="h-4 w-4" /> Komunikaty Bonusowe (z listy roboczej — odpal w dowolnej chwili!)
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {BONUS_KOMUNIKATY.map((bonus) => (
                <button
                  key={bonus.id}
                  onClick={() => {
                    onLaunchBonus(bonus);
                    onClose();
                  }}
                  className="flex flex-col items-start rounded-2xl border border-[#E3BD78]/50 bg-[#1F4A3A]/70 p-4 text-left hover:bg-[#1F4A3A] transition cursor-pointer"
                >
                  <span className="text-xs font-extrabold text-[#E3BD78]">{bonus.title}</span>
                  <span className="mt-1 text-sm text-[#F4EAD6]/90">{bonus.body}</span>
                </button>
              ))}
            </div>
          </div>

          {/* All 17 slides */}
          <div>
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-widest text-[#E3BD78]">
              Kolejność prezentacji ({slides.length} slajdów)
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => {
                    onSelectSlide(idx);
                    onClose();
                  }}
                  className={`flex flex-col items-start rounded-2xl border p-3 text-left transition cursor-pointer ${
                    idx === currentIndex
                      ? 'border-[#E3BD78] bg-[#E3BD78] text-[#241012]'
                      : 'border-[#E3BD78]/30 bg-[#1C0B0D]/70 text-[#F4EAD6] hover:bg-[#4A1D1F]'
                  }`}
                >
                  <span className="font-mono-num text-[11px] font-extrabold opacity-75">
                    {s.orderNumber ? `#${s.orderNumber}` : `Slajd ${idx + 1}`} • {s.badge}
                  </span>
                  <span className="mt-1 font-display text-sm font-extrabold leading-tight line-clamp-2">
                    {s.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface QuizEditorModalProps {
  questions: QuizQuestion[];
  onSave: (questions: QuizQuestion[]) => void;
  onClose: () => void;
}

export const QuizEditorModal: React.FC<QuizEditorModalProps> = ({
  questions,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<QuizQuestion[]>(questions);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateQ = (idx: number, patch: Partial<QuizQuestion>) => {
    setDraft((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  };

  const updateOption = (qIdx: number, optIdx: number, val: string) => {
    setDraft((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options] as [string, string, string, string];
        nextOpts[optIdx] = val;
        return { ...q, options: nextOpts };
      })
    );
  };

  const addQuestion = () => {
    setDraft((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}`,
        category: 'Młodzież',
        question: 'Nowe pytanie...',
        options: ['Opcja A', 'Opcja B', 'Opcja C', 'Opcja D'],
        correctIndex: 0,
        timeSeconds: 8,
      },
    ]);
  };

  const handleSaveCloud = async () => {
    setSaving(true);
    setError(null);
    try {
      await saveCloudConfig({ questions: draft });
      onSave(draft);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd zapisu w chmurze');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C0B0D]/90 p-4 backdrop-blur-md">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl border-2 border-[#E3BD78]/60 bg-[#2A0F12] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#E3BD78]/25 pb-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#E3BD78]">
              Edytor Pytań Quizu ({draft.length})
            </h2>
            <p className="text-xs text-[#F4EAD6]/70">
              Zmiany zapisują się w chmurze Supabase i trafiają do wszystkich współorganizatorów.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDraft(DEFAULT_QUIZ_QUESTIONS)}
              className="rounded-xl border border-[#E3BD78]/40 px-3 py-1.5 text-xs font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] cursor-pointer"
            >
              Przywróć domyślne
            </button>
            <button
              onClick={onClose}
              className="rounded-xl border border-[#F4EAD6]/25 p-2 text-[#F4EAD6] hover:bg-[#B8452F] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-[#B8452F] bg-[#B8452F]/25 px-4 py-2 text-xs font-bold text-[#F4EAD6]">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {draft.map((q, idx) => (
            <div key={q.id} className="rounded-2xl border border-[#E3BD78]/35 bg-[#1C0B0D]/80 p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-num text-xs font-extrabold text-[#E3BD78]">
                  PYTANIE #{idx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <select
                    value={q.category}
                    onChange={(e) =>
                      updateQ(idx, { category: e.target.value as QuizQuestion['category'] })
                    }
                    className="rounded-lg bg-[#2A0F12] px-2 py-1 text-xs font-bold text-[#F4EAD6]"
                  >
                    <option value="Młodzież">Młodzież</option>
                    <option value="Wigilijka">Wigilijka</option>
                    <option value="Trudne (dla starszych)">Trudne (dla starszych)</option>
                  </select>
                  <select
                    value={q.timeSeconds}
                    onChange={(e) => updateQ(idx, { timeSeconds: Number(e.target.value) })}
                    className="rounded-lg bg-[#2A0F12] px-2 py-1 font-mono-num text-xs font-bold text-[#E3BD78]"
                  >
                    {[5, 7, 8, 10, 12, 15].map((s) => (
                      <option key={s} value={s}>
                        {s} sek
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => setDraft((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-lg p-1 text-[#B8452F] hover:bg-[#4A1D1F] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={q.question}
                onChange={(e) => updateQ(idx, { question: e.target.value })}
                className="mb-3 w-full rounded-xl border border-[#E3BD78]/30 bg-[#2A0F12] px-3 py-2 text-sm font-bold text-[#F4EAD6]"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, oIdx) => (
                  <div key={oIdx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctIndex === oIdx}
                      onChange={() => updateQ(idx, { correctIndex: oIdx as 0 | 1 | 2 | 3 })}
                      className="accent-[#E3BD78]"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateOption(idx, oIdx, e.target.value)}
                      className={`w-full rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                        q.correctIndex === oIdx
                          ? 'border-[#E3BD78] bg-[#1F4A3A]/70 text-[#F4EAD6]'
                          : 'border-[#F4EAD6]/20 bg-[#2A0F12]/60 text-[#F4EAD6]/85'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#E3BD78]/25 pt-4">
          <button
            onClick={addQuestion}
            className="flex items-center gap-1.5 rounded-xl border border-[#E3BD78]/50 bg-[#1F4A3A] px-4 py-2.5 text-sm font-bold text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Dodaj pytanie
          </button>

          <button
            onClick={handleSaveCloud}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-[#E3BD78] px-6 py-2.5 text-sm font-extrabold text-[#241012] hover:bg-[#F4EAD6] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Cloud className="h-4 w-4" />}
            {saving ? 'Zapisywanie...' : 'Zapisz w chmurze'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface TrackManagerModalProps {
  tracks: MelodyTrack[];
  onSave: (tracks: MelodyTrack[]) => void;
  onClose: () => void;
}

export const TrackManagerModal: React.FC<TrackManagerModalProps> = ({
  tracks,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<MelodyTrack[]>(tracks);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
          startMode: (draft.length + i) % 2 === 1 ? 'Od środka' : 'Od początku',
          startSeconds: 40,
          audioUrl: uploaded.publicUrl,
          storagePath: uploaded.path,
          fileName: uploaded.fileName,
        });
      }
      setDraft((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd wgrywania pliku MP3');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addEmptyRound = () => {
    setDraft((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        title: 'Nowy utwór',
        artist: 'Wykonawca',
        hint: '',
        startMode: 'Od początku',
        startSeconds: 0,
      },
    ]);
  };

  const removeTrack = async (idx: number) => {
    const target = draft[idx];
    setDraft((prev) => prev.filter((_, i) => i !== idx));
    if (target?.storagePath) {
      deleteAudioFile(target.storagePath);
    }
  };

  const handleSaveCloud = async () => {
    setSaving(true);
    setError(null);
    try {
      await saveCloudConfig({ tracks: draft });
      onSave(draft);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd zapisu listy w chmurze');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C0B0D]/90 p-4 backdrop-blur-md">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-3xl border-2 border-[#E3BD78]/60 bg-[#2A0F12] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#E3BD78]/25 pb-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#E3BD78]">
              Utwory „Jaka to melodia?” (Chmura)
            </h2>
            <p className="text-xs text-[#F4EAD6]/70">
              Pliki MP3 wysyłane są do Supabase Storage — zagrają na każdym urządzeniu!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDraft(DEFAULT_MELODY_TRACKS)}
              className="rounded-xl border border-[#E3BD78]/40 px-3 py-1.5 text-xs font-bold text-[#F4EAD6] hover:bg-[#4A1D1F] cursor-pointer"
            >
              Domyślne
            </button>
            <button
              onClick={onClose}
              className="rounded-xl border border-[#F4EAD6]/25 p-2 text-[#F4EAD6] hover:bg-[#B8452F] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-[#B8452F] bg-[#B8452F]/25 px-4 py-2 text-xs font-bold text-[#F4EAD6]">
            {error}
          </div>
        )}

        <label className="mb-4 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#E3BD78]/60 bg-[#1F4A3A]/50 p-4 text-sm font-bold text-[#F4EAD6] hover:bg-[#1F4A3A]">
          {uploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-[#E3BD78]" />
              Wysyłanie MP3 do chmury...
            </>
          ) : (
            <>
              <Upload className="h-5 w-5 text-[#E3BD78]" />
              Wgraj pliki MP3 / audio do chmury (maks. 25 MB)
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

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {draft.map((t, idx) => (
            <div key={t.id} className="rounded-2xl border border-[#E3BD78]/35 bg-[#1C0B0D]/80 p-3.5">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-mono-num text-xs font-extrabold text-[#E3BD78]">#{idx + 1}</span>
                <input
                  type="text"
                  value={t.title}
                  onChange={(e) =>
                    setDraft((p) => p.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
                  }
                  placeholder="Tytuł piosenki"
                  className="flex-1 rounded-lg bg-[#2A0F12] px-2.5 py-1 text-sm font-bold text-[#F4EAD6]"
                />
                <input
                  type="text"
                  value={t.artist}
                  onChange={(e) =>
                    setDraft((p) => p.map((x, i) => (i === idx ? { ...x, artist: e.target.value } : x)))
                  }
                  placeholder="Wykonawca"
                  className="flex-1 rounded-lg bg-[#2A0F12] px-2.5 py-1 text-sm text-[#E3BD78]"
                />
                <button
                  onClick={() => removeTrack(idx)}
                  className="p-1 text-[#B8452F] hover:bg-[#4A1D1F] rounded-lg cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <select
                  value={t.startMode}
                  onChange={(e) =>
                    setDraft((p) =>
                      p.map((x, i) =>
                        i === idx
                          ? { ...x, startMode: e.target.value as 'Od początku' | 'Od środka' }
                          : x
                      )
                    )
                  }
                  className="rounded-lg bg-[#2A0F12] px-2 py-1 font-bold text-[#F4EAD6]"
                >
                  <option value="Od początku">Od początku</option>
                  <option value="Od środka">Od środka</option>
                </select>
                {t.startMode === 'Od środka' && (
                  <label className="flex items-center gap-1 text-[#F4EAD6]/80">
                    Start od (sek):
                    <input
                      type="number"
                      min={0}
                      max={300}
                      value={t.startSeconds}
                      onChange={(e) =>
                        setDraft((p) =>
                          p.map((x, i) =>
                            i === idx ? { ...x, startSeconds: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-16 rounded-lg bg-[#2A0F12] px-2 py-1 font-mono-num text-[#E3BD78]"
                    />
                  </label>
                )}
                {t.audioUrl && (
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400">☁️ {t.fileName || 'MP3 w chmurze'}</span>
                    <audio controls src={t.audioUrl} className="h-7 max-w-[180px]" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#E3BD78]/25 pt-4">
          <button
            onClick={addEmptyRound}
            className="flex items-center gap-1.5 rounded-xl border border-[#E3BD78]/50 bg-[#1F4A3A] px-4 py-2.5 text-sm font-bold text-[#F4EAD6] hover:bg-[#E3BD78] hover:text-[#241012] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Dodaj rundę (Spotify/DJ)
          </button>

          <button
            onClick={handleSaveCloud}
            disabled={saving || uploading}
            className="flex items-center gap-2 rounded-xl bg-[#E3BD78] px-6 py-2.5 text-sm font-extrabold text-[#241012] hover:bg-[#F4EAD6] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Cloud className="h-4 w-4" />}
            {saving ? 'Zapisywanie...' : 'Zapisz w chmurze'}
          </button>
        </div>
      </div>
    </div>
  );
};
