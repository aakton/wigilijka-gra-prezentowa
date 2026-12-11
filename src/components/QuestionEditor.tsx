import React from "react";
import { QuizQuestion, QuestionKind } from "../types";
import { DEFAULT_QUIZ_QUESTIONS } from "../data/gameData";
import { KIND_LABELS } from "../lib/quiz";
import { importQuestionImage } from "../lib/images";
const activeKinds = Object.entries(KIND_LABELS).filter(
  ([kind]) => kind !== "zoom",
);

export function QuestionEditor({
  questions,
  onChange,
}: {
  questions: QuizQuestion[];
  onChange: (q: QuizQuestion[]) => void;
}) {
  const patch = (i: number, p: Partial<QuizQuestion>) =>
    onChange(questions.map((q, j) => (j === i ? { ...q, ...p } : q)));
  const preset = (kind: QuestionKind) => ({
    ...DEFAULT_QUIZ_QUESTIONS.find((q) => q.kind === kind)!,
    id: crypto.randomUUID(),
  });
  return (
    <div className="question-editor">
      <p>
        Do 1000 punktów za dokładność. Ostatnia odpowiedź zapisuje się po
        czasie. Zapisz zmiany w chmurze, aby udostępnić je prowadzącemu. Dodane
        obrazy zapisują się razem z pytaniami.
      </p>
      {questions.map((q, i) => (
        <article key={q.id}>
          <div className="fields">
            <label>
              Typ rundy
              <select
                value={q.kind ?? ""}
                onChange={(e) =>
                  patch(i, preset(e.target.value as QuestionKind))
                }
              >
                {!q.kind && <option value="">Starsze pytanie ABCD</option>}
                {activeKinds.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Czas (sekundy)
              <input
                type="number"
                min="5"
                max="180"
                value={q.timeSeconds}
                onChange={(e) =>
                  patch(i, { timeSeconds: Number(e.target.value) })
                }
              />
            </label>
          </div>
          <label>
            Pytanie
            <input
              value={q.question}
              onChange={(e) => patch(i, { question: e.target.value })}
            />
          </label>
          <label>
            Odpowiedź do pokazania na ekranie
            <input
              value={q.answerLabel ?? ""}
              onChange={(e) => patch(i, { answerLabel: e.target.value })}
            />
          </label>
          {(q.kind === "geo" ||
            q.kind === "spot" ||
            q.kind === "zoom" ||
            q.kind === "color") && (
            <>
              <label>
                Adres ilustracji / przezroczystego logo
                <input
                  value={q.imageUrl ?? ""}
                  onChange={(e) =>
                    patch(i, {
                      imageUrl: e.target.value,
                      logoBackdrop: undefined,
                      imageCredit: undefined,
                      imageSource: undefined,
                    })
                  }
                />
              </label>
              <label>
                Dodaj obraz (PNG, JPG, WebP, maks. 10 MB)
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    if (f.size > 10 * 1024 * 1024) {
                      alert("Maksymalny rozmiar obrazu to 10 MB.");
                      return;
                    }
                    const el = e.currentTarget;
                    el.disabled = true;
                    try {
                      const imageUrl = await importQuestionImage(f);
                      patch(i, {
                        imageUrl,
                        imageCredit: undefined,
                        imageSource: undefined,
                      });
                    } catch (err) {
                      alert(String(err));
                    } finally {
                      el.disabled = false;
                      el.value = "";
                    }
                  }}
                />
              </label>
              {q.imageUrl && (
                <img
                  src={q.imageUrl}
                  alt="Podgląd ilustracji"
                  style={{ maxHeight: 160, objectFit: "contain" }}
                />
              )}
            </>
          )}
          {q.kind === "geo" && (
            <div className="fields">
              {(["lat", "lng"] as const).map((k) => (
                <label key={k}>
                  {k === "lat"
                    ? "Szerokość geograficzna"
                    : "Długość geograficzna"}
                  <input
                    type="number"
                    step="0.00001"
                    min={k === "lat" ? -85 : -180}
                    max={k === "lat" ? 85 : 180}
                    value={(q.target as { lat: number; lng: number })?.[k] ?? 0}
                    onChange={(e) =>
                      patch(i, {
                        target: {
                          ...(q.target as { lat: number; lng: number }),
                          [k]: Number(e.target.value),
                        },
                      })
                    }
                  />
                </label>
              ))}
              <label>
                Skala odległości (km)
                <input
                  type="number"
                  min="1"
                  value={q.tolerance ?? 2000}
                  onChange={(e) =>
                    patch(i, { tolerance: Number(e.target.value) })
                  }
                />
              </label>
            </div>
          )}
          {q.kind === "number" && (
            <div className="fields">
              {(["min", "max", "step", "target", "tolerance"] as const).map(
                (k) => (
                  <label key={k}>
                    {
                      {
                        min: "Minimum",
                        max: "Maksimum",
                        step: "Krok",
                        target: "Poprawna liczba",
                        tolerance: "Odchylenie dające 0 pkt",
                      }[k]
                    }
                    <input
                      type="number"
                      value={Number(q[k] ?? 1)}
                      onChange={(e) =>
                        patch(i, { [k]: Number(e.target.value) })
                      }
                    />
                  </label>
                ),
              )}
              <label>
                Jednostka
                <input
                  value={q.unit ?? ""}
                  onChange={(e) => patch(i, { unit: e.target.value })}
                />
              </label>
            </div>
          )}
          {q.kind === "order" && (
            <label>
              Elementy w poprawnej kolejności (jeden w wierszu)
              <textarea
                rows={5}
                value={q.items?.join("\n") ?? ""}
                onChange={(e) => {
                  const items = e.target.value.split("\n");
                  patch(i, { items, target: items.map((_, j) => j) });
                }}
              />
            </label>
          )}
          {q.kind === "color" && (
            <label>
              Oryginalny kolor
              <input
                type="color"
                value={String(q.target)}
                onChange={(e) => patch(i, { target: e.target.value })}
              />
              <small>
                Własne logo powinno mieć przezroczyste tło. Wybrany kolor
                wypełnia jego sylwetkę.
              </small>
            </label>
          )}
          {(q.kind === "spot" || q.kind === "zoom") && (
            <>
              <div className="fields">
                {(["x", "y"] as const).map((k) => (
                  <label key={k}>
                    {k === "x" ? "Poziomo od lewej" : "Pionowo od góry"} (%)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={Math.round(
                        ((q.target as { x: number; y: number })?.[k] ?? 0.5) *
                          100,
                      )}
                      onChange={(e) =>
                        patch(i, {
                          target: {
                            ...(q.target as { x: number; y: number }),
                            [k]: Number(e.target.value) / 100,
                          },
                        })
                      }
                    />
                  </label>
                ))}
              </div>
              <small>
                {q.kind === "spot"
                  ? "Współrzędne środka ukrytego obiektu."
                  : "Współrzędne środka powiększanego fragmentu."}
              </small>
            </>
          )}
          {q.kind === "zoom" && (
            <label>
              Akceptowane odpowiedzi (po jednej w wierszu)
              <textarea
                value={q.acceptedAnswers?.join("\n") ?? ""}
                onChange={(e) =>
                  patch(i, { acceptedAnswers: e.target.value.split("\n") })
                }
              />
            </label>
          )}
          <div className="editor-actions">
            <button
              disabled={i === 0}
              onClick={() => {
                const a = [...questions];
                [a[i - 1], a[i]] = [a[i], a[i - 1]];
                onChange(a);
              }}
            >
              ↑ Wcześniej
            </button>
            <button
              disabled={i === questions.length - 1}
              onClick={() => {
                const a = [...questions];
                [a[i + 1], a[i]] = [a[i], a[i + 1]];
                onChange(a);
              }}
            >
              ↓ Później
            </button>
            <button
              onClick={() => onChange(questions.filter((_, j) => i !== j))}
            >
              Usuń rundę
            </button>
          </div>
        </article>
      ))}
      <div className="editor-actions">
        {activeKinds.map(([k, l]) => (
          <button
            key={k}
            onClick={() => onChange([...questions, preset(k as QuestionKind)])}
          >
            + {l}
          </button>
        ))}
      </div>
    </div>
  );
}
