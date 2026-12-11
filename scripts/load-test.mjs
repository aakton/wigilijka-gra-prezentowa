import { build } from "esbuild";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
await mkdir("node_modules/.cache", { recursive: true });
const dir = await mkdtemp(
  join(process.cwd(), "node_modules/.cache/load-test-"),
);
const outfile = join(dir, "load.mjs");
await build({
  entryPoints: ["scripts/load-test.ts"],
  bundle: true,
  packages: "external",
  platform: "node",
  format: "esm",
  outfile,
  define: { "import.meta.env.BASE_URL": '"/wigilijka-gra-prezentowa/"' },
});
try {
  await import(pathToFileURL(outfile).href);
} finally {
  await rm(dir, { recursive: true, force: true });
}
