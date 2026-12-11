import { Reorder } from "framer-motion";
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
  nearest,
}: {
  onChange?: (v: QuizAnswer) => void;
  target?: { lat: number; lng: number };
  guesses?: { lat: number; lng: number }[];
  nearest?: { lat: number; lng: number };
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
      minZoom: target ? 1 : 2,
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
      L.circleMarker([g.lat, g.lng], {
        radius: 5,
        color: "#843527",
        fillOpacity: 0.65,
      }).addTo(m);
    if (target) {
      L.circleMarker([target.lat, target.lng], {
        radius: 10,
        color: "#1F4A3A",
        fillOpacity: 1,
      }).addTo(m);
    }
    if (nearest && target) {
      L.polyline(
        [
          [target.lat, target.lng],
          [nearest.lat, nearest.lng],
        ],
        { color: "#2A0F12", dashArray: "6 6", weight: 2 },
      ).addTo(m);
      L.circleMarker([nearest.lat, nearest.lng], {
        radius: 9,
        color: "#2A0F12",
        fillColor: "#E3BD78",
        fillOpacity: 1,
      }).addTo(m);
    }
    const t = setTimeout(() => {
      m.invalidateSize();
      if (target && guesses.length)
        m.fitBounds(L.latLngBounds([target, ...guesses]), {
          padding: [28, 28],
          maxZoom: 7,
          animate: false,
        });
    }, 100);
    return () => {
      clearTimeout(t);
      m.stop();
      m.remove();
    };
  }, []);
  return (
    <div
      ref={div}
      className={target ? "guess-map guess-map-reveal" : "guess-map"}
      aria-label="Mapa świata — dotknij, aby zaznaczyć lokalizację"
    />
  );
}
function SpotPicker({
  imageUrl,
  disabled,
  onChange,
}: {
  imageUrl: string;
  disabled: boolean;
  onChange: (point: { x: number; y: number }) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const selection = useRef({ disabled, onChange });
  selection.current = { disabled, onChange };

  useEffect(() => {
    const container = viewport.current;
    if (!container) return;
    const photo = new Image();
    let map: L.Map | undefined;
    let resize: ResizeObserver | undefined;
    photo.onload = () => {
      const { naturalWidth: width, naturalHeight: height } = photo;
      const bounds = L.latLngBounds([-height, 0], [0, width]);
      container.style.aspectRatio = `${width} / ${height}`;
      const view = L.map(container, {
        crs: L.CRS.Simple,
        attributionControl: false,
        boxZoom: false,
        doubleClickZoom: false,
        scrollWheelZoom: false,
        touchZoom: true,
        zoomSnap: 0,
        maxBounds: bounds,
        maxBoundsViscosity: 1,
      });
      map = view;
      const fit = () => {
        view.invalidateSize();
        const size = view.getSize();
        const scale = Math.min(size.x / width, size.y / height);
        if (scale === 0) return;
        const minZoom = view.getScaleZoom(scale, 0);
        view.setMinZoom(minZoom);
        view.setMaxZoom(minZoom + 4);
      };
      fit();
      view.fitBounds(bounds);
      L.imageOverlay(imageUrl, bounds, {
        alt: "Zdjęcie grupowe. Zaznacz środek twarzy.",
      }).addTo(view);
      resize = new ResizeObserver(fit);
      resize.observe(container);

      let marker: L.Marker | undefined;
      view.on("click", ({ latlng }: L.LeafletMouseEvent) => {
        if (selection.current.disabled || !bounds.contains(latlng)) return;
        const point = { x: latlng.lng / width, y: -latlng.lat / height };
        if (marker) marker.setLatLng(latlng);
        else {
          marker = L.marker(latlng, {
            interactive: false,
            keyboard: false,
            icon: L.divIcon({
              className: "spot-pin",
              html: "×",
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            }),
          }).addTo(view);
        }
        selection.current.onChange(point);
      });
    };
    photo.src = imageUrl;
    return () => {
      photo.onload = null;
      resize?.disconnect();
      map?.remove();
    };
  }, [imageUrl]);

  return (
    <div
      ref={viewport}
      className="spot-image"
      aria-label="Zdjęcie grupowe. Rozsuń dwa palce, aby przybliżyć."
    />
  );
}

export function NumberLine({
  q,
  guesses = [],
  reveal = false,
}: {
  q: QuizQuestion;
  guesses?: number[];
  reveal?: boolean;
}) {
  const min = q.min ?? 0;
  const max = q.max ?? 100;
  const range = max - min;
  if (range <= 0) return null;
  const position = (value: number) => `${((value - min) / range) * 100}%`;
  const format = (value: number) =>
    value.toLocaleString("pl-PL", { maximumFractionDigits: 3 });
  const counts = new Map<number, number>();
  for (const value of guesses) counts.set(value, (counts.get(value) ?? 0) + 1);
  const answer = Number(q.target);
  const ticks = Array.from({ length: 5 }, (_, i) => min + (i * range) / 4);

  return (
    <figure className="number-line" aria-label="Oś odpowiedzi liczbowych">
      <div className="number-line-track">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="number-line-tick"
            style={{ left: position(tick) }}
          >
            {format(tick)}
          </span>
        ))}
        {reveal && (
          <>
            <span
              className="number-line-target"
              style={{ left: position(answer) }}
              aria-hidden="true"
            />
            {Array.from(counts, ([value, count]) => (
              <span
                key={value}
                className="number-line-guess"
                style={{ left: position(value) }}
                aria-label={`${format(value)} – liczba wskazań: ${count}`}
                title={`${format(value)} · ${count}`}
              >
                <span aria-hidden="true">{count > 1 ? count : ""}</span>
              </span>
            ))}
          </>
        )}
      </div>
      {reveal && (
        <figcaption className="number-line-key">
          <span>
            <i /> Poprawna odpowiedź:{" "}
            <strong>
              {format(answer)} {q.unit}
            </strong>
          </span>
          <span>
            <i /> Wskazania graczy: <strong>{guesses.length}</strong>
          </span>
        </figcaption>
      )}
    </figure>
  );
}

export function LogoPreview({
  color,
  imageUrl,
  backdrop,
}: {
  backdrop?: string;
  color: string;
  imageUrl?: string;
}) {
  if (backdrop && imageUrl)
    return (
      <div
        className="juniors-logo"
        role="img"
        aria-label="Logo Juniors z kolorowaną literą J"
      >
        <img src={backdrop} alt="" />
        <div
          style={{ backgroundColor: color, maskImage: `url("${imageUrl}")` }}
        />
      </div>
    );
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
        backdrop={q.logoBackdrop}
      />
    );
  if (q.imageUrl)
    return (
      <figure>
        <div
          className={
            q.kind === "spot"
              ? "spot-stage-photo"
              : q.kind === "zoom" && !reveal
                ? "zoom-crop"
                : ""
          }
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
          {q.kind === "spot" && reveal && q.target && (
            <span
              className="face-target"
              style={{
                left: `${(q.target as { x: number }).x * 100}%`,
                top: `${(q.target as { y: number }).y * 100}%`,
              }}
            />
          )}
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
  onChange,
  disabled = false,
}: {
  q: VisibleQuestion;
  onChange: (v: QuizAnswer) => void;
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
  const [chosen, setChosen] = useState(false);
  const [hue, setHue] = useState(210);
  const [lightness, setLightness] = useState(50);
  const colorAt = (h: number, l: number) => {
    // A fixed saturation close to the printed logo leaves two simple controls.
    const a = 0.84 * Math.min(l / 100, 1 - l / 100);
    return (
      "#" +
      [0, 8, 4]
        .map((n) => {
          const k = (n + h / 30) % 12;
          return Math.round(
            255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))),
          )
            .toString(16)
            .padStart(2, "0");
        })
        .join("")
    );
  };
  const change = (v: QuizAnswer) => {
    if (disabled) return;
    setValue(v);
    setChosen(true);
    onChange(v);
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
            disabled={disabled}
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
          <LogoPreview
            color={chosen ? String(value) : "#888888"}
            imageUrl={q.imageUrl}
            backdrop={q.logoBackdrop}
          />
          <label className="palette-label">
            Kolor
            <input
              aria-label="Kolor"
              type="range"
              min="0"
              max="359"
              value={hue}
              disabled={disabled}
              className="hue-range"
              onChange={(event) => {
                const next = Number(event.target.value);
                setHue(next);
                change(colorAt(next, lightness));
              }}
            />
          </label>
          <label className="palette-label">
            Jasność
            <input
              aria-label="Jasność"
              type="range"
              min="0"
              max="100"
              value={lightness}
              disabled={disabled}
              className="light-range"
              style={{
                background: `linear-gradient(90deg, black, hsl(${hue} 84% 50%), white)`,
              }}
              onChange={(event) => {
                const next = Number(event.target.value);
                setLightness(next);
                change(colorAt(hue, next));
              }}
            />
          </label>
        </>
      )}
      {q.kind === "order" && (
        <>
          <p>
            Chwyć kafelek i przesuń. Najwcześniejszy projekt powinien być na
            górze.
          </p>
          <Reorder.Group
            axis="y"
            values={value as number[]}
            onReorder={change}
            className="sortable-quiz"
          >
            {(value as number[]).map((index, pos) => (
              <Reorder.Item
                dragListener={!disabled}
                value={index}
                key={index}
                className="order-row"
                whileDrag={{ scale: 1.035, boxShadow: "0 10px 24px #0009" }}
                transition={{ type: "spring", stiffness: 340, damping: 30 }}
              >
                <b aria-hidden="true">⠿</b>
                <span>
                  {pos + 1}. {q.items?.[index]}
                </span>
                {[-1, 1].map((offset) => (
                  <button
                    type="button"
                    key={offset}
                    aria-label={offset < 0 ? "Przesuń w górę" : "Przesuń w dół"}
                    disabled={
                      disabled ||
                      pos + offset < 0 ||
                      pos + offset >= (value as number[]).length
                    }
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => {
                      const next = [...(value as number[])];
                      [next[pos], next[pos + offset]] = [
                        next[pos + offset],
                        next[pos],
                      ];
                      change(next);
                    }}
                  >
                    {offset < 0 ? "↑" : "↓"}
                  </button>
                ))}
              </Reorder.Item>
            ))}
          </Reorder.Group>
        </>
      )}
      {q.kind === "spot" && (
        <>
          <p>
            Rozsuń dwa palce, aby przybliżyć. Dotknij środka twarzy, aby go
            zaznaczyć.
          </p>
          {q.imageUrl && (
            <SpotPicker
              imageUrl={q.imageUrl}
              disabled={disabled}
              onChange={change}
            />
          )}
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
      <p className="answer-note" aria-live="polite">
        {chosen
          ? "Wybrano. Gra zaliczy ostatnią odpowiedź po upływie czasu."
          : "Ostatni wybór zapisze się automatycznie."}
      </p>
    </div>
  );
}
