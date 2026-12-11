import assert from "node:assert/strict";
import { DEFAULT_QUIZ_QUESTIONS as qs } from "../src/data/gameData";
import {
  scoreAnswer,
  publicQuestion,
  wireAnswer,
  validateQuestions,
  distanceKm,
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
const [geo, order, num, color, spot, zoom] = qs;
assert.equal(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 0 }), 0);
assert.ok(
  scoreAnswer(geo, { lat: 60, lng: 25 })! >
    scoreAnswer(geo, { lat: 0, lng: 0 })!,
);
assert.equal(scoreAnswer(geo, { lat: 999, lng: 2 }), null);
assert.equal(scoreAnswer(num, 12), 933);
assert.equal(scoreAnswer(num, 40), 0);
assert.equal(scoreAnswer(num, NaN), null);
assert.equal(scoreAnswer(num, 41), null);
assert.equal(scoreAnswer(order, [3, 2, 1, 0]), 0);
assert.equal(scoreAnswer(order, [0, 0, 1, 2]), null);
const pub = publicQuestion(order);
const answer = order.items!.map((label) => pub.items!.indexOf(label));
assert.equal(scoreAnswer(order, wireAnswer(order, answer)), 1000);
assert.equal(scoreAnswer(color, "#ff0000"), 1000);
assert.equal(scoreAnswer(color, "bad"), null);
assert.equal(scoreAnswer(spot, { x: 1, y: 1 }), 0);
assert.equal(scoreAnswer(spot, { x: -1, y: 0 }), null);
assert.equal(scoreAnswer(zoom, "  DRZEWKO ŚWIĄTECZNE  "), 1000);
assert.equal(scoreAnswer(zoom, "chatka"), 0);
assert.throws(() => validateQuestions([]));
assert.throws(() => validateQuestions([{ ...num, min: 50, max: 10 }]));
console.log(
  "PASS: sześć typów, punktacja, ukrywanie odpowiedzi, błędne dane i kolejność na telefonie",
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
