import { DEFAULT_QUIZ_QUESTIONS, eventQuestions } from "../src/data/gameData";
import { roundPoints } from "../src/lib/quiz";
/** Opt-in test: 100 independent real WebSocket clients against a host open in a dedicated room. */
import { createClient } from "@supabase/supabase-js";
import { writeFile } from "node:fs/promises";
import {
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  createRoomChannel,
} from "../src/lib/supabase";
import { sendPlayerEvent, sleep } from "../src/lib/roomTransport";
import { fetchCloudConfig } from "../src/lib/cloud";
import type { HostSyncPayload, QuizAnswer } from "../src/types";
const args = process.argv.slice(2),
  arg = (k: string, fallback: string) => {
    const i = args.indexOf(k);
    return i >= 0 ? (args[i + 1] ?? fallback) : fallback;
  };
const room = arg("--room", ""),
  count = Number(arg("--count", "100")),
  duration = Number(arg("--duration", "300"));
if (!/^[A-Z0-9]{4,24}$/.test(room) || count < 1 || count > 120)
  throw Error(
    "Use --room TESTROOM --count 100 (maximum 120). Use an isolated room.",
  );
const output = arg("--out", "load-test-results.json");
const cfg = await fetchCloudConfig();
const questions = eventQuestions(cfg?.questions ?? DEFAULT_QUIZ_QUESTIONS);
const expectedScores = new Map<string, number>();
const started = Date.now();
let finishing = false;
let lastState: HostSyncPayload | undefined;
const clients: any[] = [];
const connections = new Set<number>(),
  joins = new Set<number>(),
  podium = new Set<number>();
const errors: any[] = [];
const joinTimes: number[] = [];
const submitTimes: number[] = [];
const ackTimes: number[] = [];
const answered = questions.map(() => new Set<number>()),
  acked = questions.map(() => new Set<number>());
let snapshots = 0,
  maxSnapshotBytes = 0,
  unexpectedDisconnects = 0,
  duplicateChecks = 0,
  reconnects = 0;
const quantile = (a: number[], p: number) =>
  a.length
    ? Math.round(
        [...a].sort((a, b) => a - b)[
          Math.min(a.length - 1, Math.floor(a.length * p))
        ],
      )
    : null;
async function finish(reason: string) {
  if (finishing) return;
  finishing = true;
  const result = {
    reason,
    room,
    count,
    startedAt: new Date(started).toISOString(),
    durationSeconds: Math.round((Date.now() - started) / 1000),
    connected: connections.size,
    joinedAndAcknowledged: joins.size,
    questions: questions.map((q, i) => ({
      kind: q.kind,
      submitted: answered[i].size,
      acknowledged: acked[i].size,
    })),
    podiumReceived: podium.size,
    unexpectedDisconnects,
    deliberateReconnects: reconnects,
    duplicateAnswersTested: duplicateChecks,
    joinAckMs: {
      p50: quantile(joinTimes, 0.5),
      p95: quantile(joinTimes, 0.95),
      max: quantile(joinTimes, 1),
    },
    answerHttpMs: { p95: quantile(submitTimes, 0.95) },
    answerHostAckMs: {
      p50: quantile(ackTimes, 0.5),
      p95: quantile(ackTimes, 0.95),
      max: quantile(ackTimes, 1),
    },
    snapshotsReceived: snapshots,
    maxSnapshotBytes,
    scoreChecks: clients.map((p) => ({
      id: p.id,
      score: p.score,
      expected: expectedScores.get(p.id),
      rank: p.rank,
    })),
    errors,
  };
  await writeFile(output, JSON.stringify(result, null, 2));
  console.log(
    "RESULT",
    JSON.stringify({
      ...result,
      scoreChecks: undefined,
      errors: errors.slice(0, 5),
    }),
  );
  await Promise.allSettled(clients.map((p) => p.client.removeAllChannels()));
  process.exit(
    reason === "complete" &&
      joins.size === count &&
      podium.size === count &&
      acked.every((s) => s.size === count) &&
      clients.every((p) => p.score === expectedScores.get(p.id)) &&
      unexpectedDisconnects === 0
      ? 0
      : 1,
  );
}
const stop = setTimeout(() => void finish("timeout"), duration * 1000);
process.on("SIGINT", () => void finish("interrupted"));
function attach(p: any) {
  const ch = createRoomChannel(room, p.client);
  p.channel = ch;
  ch.on("broadcast", { event: "host:sync" }, async ({ payload }) => {
    const state = payload as HostSyncPayload;
    lastState = state;
    snapshots++;
    maxSnapshotBytes = Math.max(
      maxSnapshotBytes,
      Buffer.byteLength(JSON.stringify(state)),
    );
    const mine = state.playerResults?.[p.id];
    if (mine) {
      p.score = mine.score;
      p.rank = mine.rank;
      if (!joins.has(p.index)) {
        joins.add(p.index);
        joinTimes.push(Date.now() - p.joinSent);
        if (joins.size === count)
          console.log(
            `JOINED ${count}/${count} p95=${quantile(joinTimes, 0.95)}ms`,
          );
      }
    }
    const i = state.questionIndex;
    if (
      mine?.answeredQuestionIndex === i &&
      p.sent.has(i) &&
      !acked[i]?.has(p.index)
    ) {
      acked[i].add(p.index);
      ackTimes.push(Date.now() - p.answerSent[i]);
      if (acked[i].size === count)
        console.log(`ACK round=${i + 1} ${count}/${count}`);
    }
    if (state.phase === "question" && mine && !p.sent.has(i)) {
      p.sent.add(i);
      const q = questions.find((q) => q.id === state.question?.id);
      if (!q) {
        errors.push({ unknownQuestion: state.question?.id });
        return;
      }
      let value: QuizAnswer =
        q.kind === "zoom" ? q.acceptedAnswers![0] : q.target!;
      if (q.kind === "order")
        value = q.items!.map((label) => state.question!.items!.indexOf(label));
      // All clients answer within one second, after the common start time.
      await sleep(
        Math.max(0, (state.questionStartedAt ?? Date.now()) - Date.now()) +
          150 +
          ((p.index * 47) % 650),
      );
      const answer = {
        playerId: p.id,
        questionIndex: i,
        roundId: state.roundId,
        value,
        answeredAt: Date.now(),
        revision: 2,
        answerIndex: typeof value === "number" ? value : -1,
      };
      expectedScores.set(
        p.id,
        (expectedScores.get(p.id) ?? 0) +
          roundPoints(
            q,
            1000,
            answer.answeredAt - (state.questionStartedAt ?? answer.answeredAt),
          ),
      );
      p.answerSent[i] = Date.now();
      try {
        const before = Date.now();
        await sendPlayerEvent(room, "player:answer", answer);
        submitTimes.push(Date.now() - before);
        answered[i].add(p.index);
        if (p.index < 10) {
          duplicateChecks++;
          await sendPlayerEvent(
            room,
            "player:answer",
            q.kind === "number"
              ? { ...answer, revision: 1, value: q.max }
              : answer,
          );
        }
      } catch (e) {
        errors.push({ phase: "answer", i, p: p.index, message: String(e) });
      }
    }
    if (state.phase === "reveal" && i === 2 && p.index < 10 && !p.reconnected) {
      p.reconnected = true;
      reconnects++;
      p.deliberate = true;
      await p.client.removeChannel(ch);
      p.deliberate = false;
      attach(p);
    }
    if (state.phase === "podium") {
      podium.add(p.index);
      if (podium.size === count) void finish("complete");
    }
  });
  ch.subscribe((status) => {
    if (finishing) return;
    if (status === "SUBSCRIBED") {
      connections.add(p.index);
      p.joinSent = Date.now();
      void sendPlayerEvent(room, "player:join", {
        id: p.id,
        name: `Próba ${p.index + 1}`,
        avatar: "🎁",
        joinedAt: Date.now(),
      }).catch((e) =>
        errors.push({ phase: "join", p: p.index, message: String(e) }),
      );
    } else if (
      !p.deliberate &&
      (status === "CHANNEL_ERROR" ||
        status === "TIMED_OUT" ||
        status === "CLOSED")
    ) {
      unexpectedDisconnects++;
      errors.push({ phase: "connection", p: p.index, status });
    }
  });
}
console.log(
  `START ${count} real clients; isolated room ${room}; ${questions.length} rounds; max ${duration}s`,
);
await Promise.all(
  Array.from({ length: count }, async (_, index) => {
    const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      realtime: { params: { eventsPerSecond: 20 } },
    });
    const p = {
      client,
      index,
      id: `load-${started}-${index}`,
      sent: new Set<number>(),
      answerSent: {} as Record<number, number>,
      joinSent: Date.now(),
      score: 0,
      rank: 0,
      reconnected: false,
      deliberate: false,
    };
    clients.push(p);
    await sleep(Math.random() * 1000);
    attach(p);
  }),
);
// Rejoin is idempotent and only retried for users not yet acknowledged by the actual host.
setInterval(() => {
  if (finishing) return;
  for (const p of clients)
    if (!joins.has(p.index))
      void sendPlayerEvent(room, "player:join", {
        id: p.id,
        name: `Próba ${p.index + 1}`,
        avatar: "🎁",
        joinedAt: Date.now(),
      }).catch(() => {});
}, 7000);
