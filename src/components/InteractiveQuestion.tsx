import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { HostSyncPayload, QuizAnswer, QuizQuestion } from "../types";
import { KIND_LABELS, publicQuestion } from "../lib/quiz";
type VisibleQuestion = NonNullable<HostSyncPayload["question"]>;
export function GuessMap({
  onChange,
  target,
  guesses = [],
}: {
  onChange?: (v: QuizAnswer) => void;
  target?: { lat: number; lng: number };
  guesses?: { lat: number; lng: number }[];
}) {
  const div = useRef<HTMLDivElement>(null),
    cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    if (!div.current) return;
    const m = L.map(div.current, {
      worldCopyJump: true,
      dragging: Boolean(onChange),
      scrollWheelZoom: Boolean(onChange),
      doubleClickZoom: Boolean(onChange),
      boxZoom: Boolean(onChange),
      keyboard: Boolean(onChange),
      touchZoom: Boolean(onChange),
      zoomControl: Boolean(onChange),
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false,
      minZoom: 2,
      maxZoom: 10,
    }).setView(target ? [target.lat, target.lng] : [45, 15], target ? 3 : 2, {
      animate: false,
    });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(m);
    let marker: L.CircleMarker | undefined;
    m.on("click", (e: L.LeafletMouseEvent) => {
      if (!cb.current) return;
      const lat = Math.max(-85, Math.min(85, e.latlng.lat)),
        lng = ((((e.latlng.lng + 180) % 360) + 360) % 360) - 180;
      marker?.remove();
      marker = L.circleMarker([lat, lng], {
        radius: 8,
        color: "#2A0F12",
        fillColor: "#E3BD78",
        fillOpacity: 1,
      }).addTo(m);
      cb.current({ lat, lng });
    });
    for (const g of guesses)
      L.circleMarker([g.lat, g.lng], { radius: 5, color: "#B8452F" }).addTo(m);
    if (target) {
      L.circleMarker([target.lat, target.lng], {
        radius: 10,
        color: "#1F4A3A",
        fillOpacity: 1,
      }).addTo(m);
    }
    const t = setTimeout(() => m.invalidateSize(), 100);
    return () => {
      clearTimeout(t);
      m.stop();
      m.remove();
    };
  }, []);
  return (
    <div
      ref={div}
      className="guess-map"
      aria-label="Mapa świata — dotknij, aby zaznaczyć lokalizację"
    />
  );
}
export function LogoPreview({
  color,
  imageUrl,
}: {
  color: string;
  imageUrl?: string;
}) {
  return imageUrl ? (
    <div
      className="logo-mask"
      style={{
        backgroundColor: color,
        maskImage: `url("${imageUrl}")`,
        WebkitMaskImage: `url("${imageUrl}")`,
      }}
    />
  ) : (
    <svg
      viewBox="0 0 240 160"
      className="logo-preview"
      aria-label="Logo YouTube"
    >
      <rect x="20" y="20" width="200" height="120" rx="32" fill={color} />
      <path d="M102 50 158 80 102 110Z" fill="#F4EAD6" />
    </svg>
  );
}
export function QuestionVisual({
  q,
  reveal = false,
}: {
  q: QuizQuestion;
  reveal?: boolean;
}) {
  if (q.kind === "color")
    return (
      <LogoPreview
        color={reveal ? String(q.target) : "#888888"}
        imageUrl={q.imageUrl}
      />
    );
  if (q.imageUrl)
    return (
      <figure>
        <div
          className={q.kind === "zoom" && !reveal ? "zoom-crop" : ""}
          style={
            q.kind === "zoom" && !reveal
              ? {
                  backgroundImage: `url("${q.imageUrl}")`,
                  backgroundSize: "500% auto",
                  backgroundPosition: `${(q.target as { x: number })?.x * 100}% ${(q.target as { y: number })?.y * 100}%`,
                }
              : undefined
          }
        >
          <img
            src={q.imageUrl}
            alt={q.imageLabel ?? "Ilustracja zagadki"}
            style={
              q.kind === "zoom" && !reveal
                ? {
                    visibility: "hidden",
                    objectPosition: `${(q.target as { x: number })?.x * 100}% ${(q.target as { y: number })?.y * 100}%`,
                  }
                : undefined
            }
          />
        </div>
        {q.imageLabel && <figcaption>{q.imageLabel}</figcaption>}
        {q.imageCredit && (
          <figcaption>
            <a href={q.imageSource} target="_blank" rel="noreferrer">
              {q.imageCredit}
            </a>
          </figcaption>
        )}
      </figure>
    );
  if (q.kind === "order")
    return (
      <div className="timeline-preview">
        <p className="round-instruction">
          Od najwcześniejszego do najpóźniejszego
        </p>
        <div>
          {(reveal ? q.items : publicQuestion(q).items)?.map((label, i) => (
            <span key={label}>
              {reveal ? `${i + 1}. ` : ""}
              {label}
            </span>
          ))}
        </div>
      </div>
    );
  return (
    <p className="round-instruction">
      {q.kind === "number"
        ? `Zakres: ${q.min}–${q.max} ${q.unit ?? ""}`
        : "Patrz na telefon"}
    </p>
  );
}
export function AnswerControl({
  q,
  onSubmit,
  disabled = false,
}: {
  q: VisibleQuestion;
  onSubmit: (v: QuizAnswer) => void;
  disabled?: boolean;
}) {
  const [value, setValue] = useState<QuizAnswer>(
    q.kind === "number"
      ? (q.min ?? 0) +
          Math.round(((q.max ?? 100) - (q.min ?? 0)) / 2 / (q.step ?? 1)) *
            (q.step ?? 1)
      : q.kind === "color"
        ? "#808080"
        : q.kind === "order"
          ? (q.items ?? []).map((_, i) => i)
          : "",
  );
  const [chosen, setChosen] = useState(
    q.kind === "number" || q.kind === "color" || q.kind === "order",
  );
  const change = (v: QuizAnswer) => {
    setValue(v);
    setChosen(true);
  };
  return (
    <div className="answer-control">
      <p className="round-kicker">{q.kind ? KIND_LABELS[q.kind] : "Quiz"}</p>
      {q.kind === "geo" && (
        <>
          <p>Dotknij mapy. Przybliż, aby trafić dokładniej.</p>
          <GuessMap onChange={change} />
          {chosen && <p>Zaznaczono punkt na mapie.</p>}
        </>
      )}
      {q.kind === "number" && (
        <>
          <output className="number-output">
            {String(value)} <small>{q.unit}</small>
          </output>
          <input
            aria-label="Twoja liczba"
            type="range"
            min={q.min}
            max={q.max}
            step={q.step ?? 1}
            value={Number(value)}
            onInput={(e) => change(Number(e.currentTarget.value))}
            onChange={(e) => change(Number(e.target.value))}
          />
          <div className="range-labels">
            <span>{q.min}</span>
            <span>{q.max}</span>
          </div>
        </>
      )}
      {q.kind === "color" && (
        <>
          <LogoPreview color={String(value)} imageUrl={q.imageUrl} />
          <label className="color-label">
            Wybierz kolor
            <input
              aria-label="Twój kolor logo"
              type="color"
              value={String(value)}
              onInput={(e) => change(e.currentTarget.value)}
              onChange={(e) => change(e.target.value)}
            />
          </label>
        </>
      )}
      {q.kind === "order" && (
        <>
          <p>Przesuwaj strzałkami. Góra = najwcześniej.</p>
          {(value as number[]).map((index, pos) => (
            <div className="order-row" key={index}>
              <span>
                {pos + 1}. {q.items?.[index]}
              </span>
              {[-1, 1].map((d) => (
                <button
                  type="button"
                  aria-label={d < 0 ? "Przesuń w górę" : "Przesuń w dół"}
                  key={d}
                  disabled={
                    disabled ||
                    pos + d < 0 ||
                    pos + d >= (value as number[]).length
                  }
                  onClick={() => {
                    const a = [...(value as number[])];
                    [a[pos], a[pos + d]] = [a[pos + d], a[pos]];
                    change(a);
                  }}
                >
                  {d < 0 ? "↑" : "↓"}
                </button>
              ))}
            </div>
          ))}
        </>
      )}
      {q.kind === "spot" && (
        <>
          <p>Dotknij wybranego miejsca na ilustracji.</p>
          <div
            className="spot-image"
            onClick={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              change({
                x: (e.clientX - b.left) / b.width,
                y: (e.clientY - b.top) / b.height,
              });
            }}
          >
            <img src={q.imageUrl} alt="Wskaż punkt na ilustracji" />
            {chosen && (
              <span
                className="spot-pin"
                style={{
                  left: `${(value as { x: number }).x * 100}%`,
                  top: `${(value as { y: number }).y * 100}%`,
                }}
              >
                ＋
              </span>
            )}
          </div>
        </>
      )}
      {q.kind === "zoom" && (
        <>
          <p>Spójrz na fragment na dużym ekranie i wpisz odpowiedź.</p>
          <input
            aria-label="Co widzisz na fragmencie?"
            maxLength={120}
            value={String(value)}
            onChange={(e) => change(e.target.value)}
            placeholder="Twoja odpowiedź…"
          />
        </>
      )}
      {!q.kind &&
        q.options.map((o, i) => (
          <button
            type="button"
            className="order-row"
            key={i}
            onClick={() => {
              change(i);
            }}
          >
            {o}
          </button>
        ))}
      <button
        className="quiz-submit"
        disabled={disabled || !chosen || value === ""}
        onClick={() => onSubmit(value)}
      >
        Zatwierdź odpowiedź
      </button>
      <p className="answer-note">
        Do 1000 pkt za dokładność. Możesz zmieniać wybór do zatwierdzenia.
      </p>
    </div>
  );
}
