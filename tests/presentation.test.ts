import assert from "node:assert/strict";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { JOIN_QR_OPTIONS, createJoinQr } from "../src/lib/qr";
import {
  slideMotion,
  parsePresentationSettings,
} from "../src/lib/presentation";
import { SnapshotPublisher } from "../src/lib/roomTransport";
for (const width of [220, 260, 320, 520, 600]) {
  const url = "https://aakton.github.io/wigilijka-gra-prezentowa/?room=ABCD";
  const data = await createJoinQr(url, width);
  const png = PNG.sync.read(Buffer.from(data.split(",")[1], "base64"));
  const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  assert.equal(decoded?.data, url, `Decode actual QR PNG at ${width}px`);
}
assert.ok(slideMotion.enter(-1).x < 0);
assert.ok(slideMotion.exit(-1).x > 0);
assert.ok(slideMotion.enter(1).x > 0);
assert.ok(slideMotion.exit(1).x < 0);
assert.equal(
  parsePresentationSettings('{"bingoIntervalMs":4000}').bingoIntervalMs,
  4000,
);
assert.equal(
  parsePresentationSettings('{"diceIntervalSeconds":0}').diceIntervalSeconds,
  3,
);
assert.equal(parsePresentationSettings("broken").bingoMaxNumber, 75);
let state = 0;
const messages: any[] = [];
const publisher = new SnapshotPublisher(
  "UNIT",
  () => ({ state }),
  () => {},
  async (_topic, _event, payload) => {
    messages.push(payload);
  },
  100,
);
for (let i = 0; i < 100; i++) {
  state++;
  publisher.request();
}
await new Promise((r) => setTimeout(r, 60));
assert.equal(messages.length, 1);
assert.equal(messages[0].state, 100);
for (let i = 0; i < 100; i++) {
  state++;
  publisher.request();
}
await new Promise((r) => setTimeout(r, 120));
assert.equal(messages.length, 2);
assert.equal(messages[1].state, 200);
publisher.stop();
publisher.request();
await new Promise((r) => setTimeout(r, 50));
assert.equal(messages.length, 2);
console.log(
  "PASS: odczyt 5 prawdziwych kodów QR, kierunki slajdów, ustawienia i grupowanie 200 aktualizacji",
);
