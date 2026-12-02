import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

test("package.json declares valid DSH bundle metadata and existing files", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.name, "dsh-plugin-marginalia");
  assert.ok(pkg.dsh?.bundle?.patch);
  assert.ok(fs.existsSync(path.join(root, pkg.dsh.bundle.patch)));
  for (const rel of ["index.js", "client.js", "icon.svg", "LICENSE", "README.md"]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing required file: ${rel}`);
  }
});

test("locale JSON files parse cleanly", () => {
  const localeDir = path.join(root, "locale");
  const files = fs.readdirSync(localeDir).filter((f) => f.endsWith(".json"));
  assert.ok(files.length > 0, "Expected at least one locale JSON file");
  for (const f of files) {
    const parsed = JSON.parse(fs.readFileSync(path.join(localeDir, f), "utf8"));
    assert.equal(typeof parsed, "object");
  }
});

test("client.js gracefully skips activation instead of crashing when DSH host APIs are missing", async () => {
  const vm = await import("node:vm");
  const code = fs.readFileSync(path.join(root, "client.js"), "utf8");
  let loaded = null;
  const warnings = [];
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(spec) {
          loaded = spec;
        },
      },
    },
    console: {
      warn: (...args) => warnings.push(args.join(" ")),
      error: () => {},
      log: () => {},
    },
  };
  vm.runInNewContext(code, sandbox);
  assert.ok(loaded && typeof loaded.factory === "function");
  const plugin = loaded.factory(() => ({ createElement: () => null }));
  assert.doesNotThrow(() => plugin.apply({}));
  assert.ok(warnings.some((w) => w.includes("incompatible DSH host APIs")));
});
