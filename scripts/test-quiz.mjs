import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const dir = await mkdtemp(join(tmpdir(), "wigilijka-test-"));
try {
  const output = join(dir, "quiz-test.mjs");
  await build({
    entryPoints: ["tests/quiz.test.ts"],
    bundle: true,
    platform: "node",
    format: "esm",
    outfile: output,
    define: { "import.meta.env.BASE_URL": '"/wigilijka-gra-prezentowa/"' },
  });
  await import(pathToFileURL(output).href);
} finally {
  await rm(dir, { recursive: true, force: true });
}
