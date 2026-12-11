import { Player, QuizAnswer, QuizQuestion } from "../types";
export const KIND_LABELS = {
  geo: "Świąteczny GeoGuessr",
  order: "Chronologia",
  number: "Najbliżej liczby",
  color: "Pamięć kolorów",
  spot: "Sokole oko",
  zoom: "Co to za fragment?",
};
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
) {
  const rad = Math.PI / 180,
    dlat = (a.lat - b.lat) * rad,
    dlng = (a.lng - b.lng) * rad;
  const h =
    Math.sin(dlat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dlng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}
function lab(hex: string) {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92));
  const xyz = [
    (c[0] * 0.4124 + c[1] * 0.3576 + c[2] * 0.1805) / 0.95047,
    c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722,
    (c[0] * 0.0193 + c[1] * 0.1192 + c[2] * 0.9505) / 1.08883,
  ].map((v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116));
  return [116 * xyz[1] - 16, 500 * (xyz[0] - xyz[1]), 200 * (xyz[1] - xyz[2])];
}
export function scoreAnswer(q: QuizQuestion, a: unknown): number | null {
  let accuracy = 0;
  const finite = (v: unknown): v is number =>
    typeof v === "number" && Number.isFinite(v);
  if (!q.kind)
    return Number.isInteger(a) && Number(a) >= 0 && Number(a) <= 3
      ? a === q.correctIndex
        ? 1000
        : 0
      : null;
  switch (q.kind) {
    case "number":
      if (!finite(a) || a < (q.min ?? 0) || a > (q.max ?? 100)) return null;
      accuracy =
        1 -
        Math.abs(a - Number(q.target)) /
          (q.tolerance ?? (q.max ?? 100) - (q.min ?? 0));
      break;
    case "geo": {
      const v = a as { lat: number; lng: number };
      if (
        !v ||
        !finite(v.lat) ||
        !finite(v.lng) ||
        Math.abs(v.lat) > 85.1 ||
        Math.abs(v.lng) > 180
      )
        return null;
      accuracy = Math.exp(
        -distanceKm(v, q.target as typeof v) / (q.tolerance ?? 2000),
      );
      break;
    }
    case "color": {
      if (typeof a !== "string" || !/^#[0-9a-f]{6}$/i.test(a)) return null;
      const x = lab(a),
        y = lab(String(q.target));
      accuracy = 1 - Math.hypot(...x.map((v, i) => v - y[i])) / 100;
      break;
    }
    case "order": {
      if (
        !Array.isArray(a) ||
        a.length !== q.items?.length ||
        new Set(a).size !== a.length ||
        !a.every((v) => Number.isInteger(v) && v >= 0 && v < a.length)
      )
        return null;
      const target = q.target as number[];
      let pairs = 0,
        total = 0;
      for (let i = 0; i < target.length; i++)
        for (let j = i + 1; j < target.length; j++) {
          total++;
          if (a.indexOf(target[i]) < a.indexOf(target[j])) pairs++;
        }
      accuracy = total ? pairs / total : 0;
      break;
    }
    case "spot": {
      const v = a as { x: number; y: number },
        t = q.target as typeof v;
      if (
        !v ||
        !finite(v.x) ||
        !finite(v.y) ||
        v.x < 0 ||
        v.x > 1 ||
        v.y < 0 ||
        v.y > 1
      )
        return null;
      accuracy = 1 - Math.hypot(v.x - t.x, v.y - t.y) / (q.tolerance ?? 0.3);
      break;
    }
    case "zoom":
      if (typeof a !== "string" || a.length > 120) return null;
      accuracy = q.acceptedAnswers?.some((x) => normalize(x) === normalize(a))
        ? 1
        : 0;
      break;
  }
  return Math.round(1000 * Math.max(0, Math.min(1, accuracy)));
}
export function imageToken(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i++)
    hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  return `${value.length}-${hash}`;
}
export function publicQuestion(q: QuizQuestion) {
  const {
    target,
    correctIndex,
    acceptedAnswers,
    answerLabel,
    sourceUrl,
    ...visible
  } = q;
  const embedded = q.imageUrl?.startsWith("data:");
  // Large embedded pictures are fetched once, not repeated in every room broadcast.
  return {
    ...visible,
    imageUrl: embedded ? undefined : q.imageUrl,
    imageInConfig:
      embedded && (q.kind === "spot" || q.kind === "color")
        ? imageToken(q.imageUrl!)
        : undefined,
    items: q.items
      ? [...q.items].sort((a, b) => a.localeCompare(b, "pl")).reverse()
      : undefined,
  };
}
export function wireAnswer(q: QuizQuestion, a: QuizAnswer): QuizAnswer {
  // Match the phone's initial label order back to the author's item indices.
  if (q.kind === "order" && Array.isArray(a)) {
    const labels = [...(q.items ?? [])]
      .sort((a, b) => a.localeCompare(b, "pl"))
      .reverse();
    return a.map((i) => (q.items ?? []).indexOf(labels[i]));
  }
  return a;
}
export function validateQuestions(qs: QuizQuestion[]) {
  if (new Set(qs.map((q) => q.id)).size !== qs.length)
    throw Error("Każda runda musi mieć inny identyfikator.");
  if (!qs.length) throw Error("Dodaj przynajmniej jedno pytanie.");
  for (const q of qs) {
    if (!q.question.trim() || q.timeSeconds < 5 || q.timeSeconds > 180)
      throw Error("Każde pytanie potrzebuje treści i czasu 5–180 s.");
    if (
      q.kind === "number" &&
      (!(Number(q.max) > Number(q.min)) ||
        Number(q.target) < Number(q.min) ||
        Number(q.target) > Number(q.max) ||
        !(Number(q.step) > 0))
    )
      throw Error("Sprawdź zakres, krok i odpowiedź liczbową.");
    if (
      q.kind === "order" &&
      (!q.items ||
        q.items.length < 2 ||
        new Set(q.items).size !== q.items.length ||
        q.items.some((x) => !x.trim()))
    )
      throw Error("Chronologia wymaga przynajmniej dwóch różnych elementów.");
    if (q.kind === "zoom" && !q.acceptedAnswers?.some((x) => x.trim()))
      throw Error("Podaj akceptowaną odpowiedź fragmentu.");
    if (
      (q.kind === "spot" || q.kind === "zoom" || q.kind === "geo") &&
      !q.imageUrl
    )
      throw Error("Dodaj ilustrację do rundy.");
    if (
      q.tolerance !== undefined &&
      (!Number.isFinite(q.tolerance) || q.tolerance <= 0)
    )
      throw Error("Skala punktacji musi być większa od zera.");
    if (q.kind && q.kind !== "zoom" && scoreAnswer(q, q.target) === null)
      throw Error("Sprawdź prawidłową odpowiedź.");
  }
}

// The timed photo round reserves a quarter of its points for speed. A miss earns nothing.
export function roundPoints(
  question: QuizQuestion,
  accuracy: number,
  elapsedMs: number,
) {
  if (question.kind !== "spot") return accuracy;
  const speed =
    1 - Math.min(1, Math.max(0, elapsedMs / (question.timeSeconds * 1000)));
  return Math.round(accuracy * (0.75 + 0.25 * speed));
}

export function lastAnswerBefore<T extends { answeredAt: number }>(
  answers: readonly T[],
  deadline: number,
): T | undefined {
  for (let index = answers.length - 1; index >= 0; index--) {
    if (answers[index].answeredAt <= deadline) return answers[index];
  }
}

export function rewindQuizPlayer(player: Player, beforeIndex: number): Player {
  const answers: Player["answers"] = {};
  let score = 0;
  let streak = 0;
  for (let index = 0; index < beforeIndex; index++) {
    const answer = player.answers[index];
    streak = answer?.correct ? streak + 1 : 0;
    if (answer) {
      answers[index] = answer;
      score += answer.points;
    }
  }
  const last = answers[beforeIndex - 1];
  return {
    ...player,
    answers,
    score,
    streak,
    lastPoints: beforeIndex > 0 ? (last?.points ?? 0) : undefined,
    lastCorrect: beforeIndex > 0 ? (last?.correct ?? false) : undefined,
  };
}
