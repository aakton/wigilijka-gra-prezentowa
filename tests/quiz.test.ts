import assert from "node:assert/strict";
import { DEFAULT_QUIZ_QUESTIONS as qs } from "../src/data/gameData";
import {
  scoreAnswer,
  publicQuestion,
  wireAnswer,
  validateQuestions,
  distanceKm,
  roundPoints,
  lastAnswerBefore,
} from "../src/lib/quiz";
validateQuestions(qs);
for (const q of qs) {
  assert.equal(
    scoreAnswer(q, q.kind === "zoom" ? "CHOINKA" : q.target),
    1000,
    `ideal ${q.kind}`,
  );
  const pub = publicQuestion(q);
  for (const field of [
    "target",
    "correctIndex",
    "acceptedAnswers",
    "answerLabel",
  ])
    assert.ok(!(field in pub), `answer leak ${field}`);
}
const [geo, order, num, color, spot] = qs;
assert.equal(qs.length, 5);
assert.equal(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 0 }), 0);
assert.ok(
  scoreAnswer(geo, { lat: 60, lng: 25 })! >
    scoreAnswer(geo, { lat: 0, lng: 0 })!,
);
assert.equal(scoreAnswer(geo, { lat: 999, lng: 2 }), null);
assert.equal(scoreAnswer(num, 6), 900);
assert.equal(scoreAnswer(num, 15), 0);
assert.equal(scoreAnswer(num, NaN), null);
assert.equal(scoreAnswer(num, 41), null);
assert.equal(scoreAnswer(order, [5, 4, 3, 2, 1, 0]), 0);
assert.equal(scoreAnswer(order, [0, 0, 1, 2]), null);
const pub = publicQuestion(order);
const answer = order.items!.map((label) => pub.items!.indexOf(label));
assert.equal(scoreAnswer(order, wireAnswer(order, answer)), 1000);
assert.equal(scoreAnswer(color, "#ee603c"), 1000);
assert.equal(scoreAnswer(color, "bad"), null);
assert.equal(scoreAnswer(spot, { x: 1, y: 1 }), 0);
assert.equal(scoreAnswer(spot, { x: -1, y: 0 }), null);
assert.equal(roundPoints(spot, 1000, 0), 1000);
assert.equal(roundPoints(spot, 1000, 30000), 750);
assert.equal(roundPoints(spot, 0, 0), 0);
assert.equal(roundPoints(geo, 500, 3000), 500);
assert.throws(() => validateQuestions([]));
assert.throws(() => validateQuestions([{ ...num, min: 50, max: 10 }]));
console.log(
  "PASS: pięć rund, punktacja, ukrywanie odpowiedzi, błędne dane i kolejność na telefonie",
);

const photoQuestion = {
  ...spot,
  imageUrl: "data:image/webp;base64," + "x".repeat(300000),
};
const transmitted = publicQuestion(photoQuestion);
assert.equal(transmitted.imageUrl, undefined);
assert.ok(transmitted.imageInConfig);
assert.ok(
  JSON.stringify(transmitted).length < 2000,
  "Embedded media must stay outside realtime messages",
);

const changedAnswers = [
  { answeredAt: 100, value: 3 },
  { answeredAt: 200, value: 5 },
  { answeredAt: 300, value: 8 },
];
assert.equal(lastAnswerBefore(changedAnswers, 230)?.value, 5);
assert.equal(lastAnswerBefore(changedAnswers, 200)?.value, 5);
assert.equal(lastAnswerBefore(changedAnswers, 99), undefined);
