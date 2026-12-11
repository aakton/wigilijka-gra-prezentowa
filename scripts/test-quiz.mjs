import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
await mkdir("node_modules/.cache", { recursive: true });
const dir = await mkdtemp(
  join(process.cwd(), "node_modules/.cache/wigilijka-test-"),
);
try {
  for (const entry of ["tests/quiz.test.ts", "tests/presentation.test.ts"]) {
    const output = join(dir, entry.split("/").pop() + ".mjs");
    await build({
      entryPoints: [entry],
      bundle: true,
      packages: "external",
      platform: "node",
      format: "esm",
      outfile: output,
      define: { "import.meta.env.BASE_URL": '"/wigilijka-gra-prezentowa/"' },
    });
    await import(pathToFileURL(output).href);
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
