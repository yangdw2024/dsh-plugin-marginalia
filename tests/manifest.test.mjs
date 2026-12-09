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

test("client.js retains side sessions with facets.conversation=true and does not swallow link errors", () => {
  const clientCode = fs.readFileSync(path.join(root, "client.js"), "utf8");
  assert.match(clientCode, /facets:\s*\{\s*conversation:\s*true\s*\}/);
  assert.equal(clientCode.includes(").catch(() => null)"), false);
});

test("index.js inherits model, approval, and sandbox without selectModel/setPolicy and seeds turn even when seq > 0", async () => {
  const hostMod = await import("../index.js");
  assert.equal(hostMod.inject.includes("agentDefaultModel"), false);

  const routes = new Map();
  const createdSessions = new Map();
  let selectModelCalled = false;
  let setPolicyCalled = false;
  let liveModelSelected = null;

  const makeSession = (id, events = []) => {
    const list = [...events];
    return {
      id,
      header: { cwd: process.cwd() },
      get seq() {
        return list.length;
      },
      eventAt(i) {
        return list[i];
      },
      append(type, data) {
        list.push({ type, data });
      },
      deriveMessages() {
        return [];
      },
      events: list,
    };
  };

  const mainSession = makeSession("main-1");
  const mainAgent = {
    id: "main-1",
    model: { current: () => ({ provider: "deepseek", model: "deepseek-chat", reasoningEffort: "high" }) },
  };
  const liveAgents = new Map([["main-1", mainAgent]]);

  const fakeCtx = {
    sessions: {
      get: (id) => (id === "main-1" ? mainSession : createdSessions.get(id)),
    },
    agents: {
      list: () => [...liveAgents.values()],
      get: (id) => liveAgents.get(id),
    },
    sessionController: {
      async create({ sessionId }) {
        const s = makeSession(sessionId);
        createdSessions.set(sessionId, s);
        liveAgents.set(sessionId, {
          id: sessionId,
          ctx: { systemPrompt: { context: () => () => {} } },
          model: {
            select(m) {
              liveModelSelected = m;
            },
          },
        });
      },
      async selectModel() {
        selectModelCalled = true;
      },
    },
    connection: {
      fetch: {
        register(spec) {
          routes.set(spec.path, spec);
          return () => routes.delete(spec.path);
        },
      },
    },
    get(name) {
      if (name === "approval") {
        return {
          overrideOf: () => "never",
          setPolicy: () => {
            setPolicyCalled = true;
          },
        };
      }
      if (name === "sandboxPolicy") {
        return {
          overrideOf: () => "read-only",
        };
      }
      return undefined;
    },
    on() {
      return () => {};
    },
    effect(fn) {
      fn();
    },
  };

  hostMod.apply(fakeCtx);

  const createRoute = routes.get("/api/marginalia/session");
  assert.ok(createRoute);
  const res = await createRoute.fetch(
    new Request("http://localhost/api/marginalia/session", {
      method: "POST",
      body: JSON.stringify({ mainSessionId: "main-1" }),
    }),
  );
  const data = await res.json();
  assert.ok(data.sessionId.startsWith("marginalia-"));
  assert.equal(selectModelCalled, false);
  assert.equal(setPolicyCalled, false);
  assert.deepEqual(liveModelSelected, {
    provider: "deepseek",
    model: "deepseek-chat",
    reasoningEffort: "high",
  });

  const sideSession = createdSessions.get(data.sessionId);
  const types = sideSession.events.map((e) => e.type);
  assert.deepEqual(types, ["approval/policy", "sandbox/mode", "turn/start", "turn/end"]);
  assert.equal(sideSession.events[0].data.policy, "never");
  assert.equal(sideSession.events[1].data.mode, "read-only");

  // /api/marginalia/link validates marginalia- prefix
  const linkRoute = routes.get("/api/marginalia/link");
  const badLink = await linkRoute.fetch(
    new Request("http://localhost/api/marginalia/link", {
      method: "POST",
      body: JSON.stringify({ sideSessionId: "other-123", mainSessionId: "main-1" }),
    }),
  );
  assert.equal(badLink.status, 400);
});

test("v0.4.8 regressions: version sync across all manifests, circular marginalia-* rejection (400), and cross-site/relay rejection (403)", async () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const cff = fs.readFileSync(path.join(root, "CITATION.cff"), "utf8");
  const mkt = JSON.parse(fs.readFileSync(path.join(root, "market-index.example.json"), "utf8"));
  const cli = fs.readFileSync(path.join(root, "client.js"), "utf8");
  const idx = fs.readFileSync(path.join(root, "index.js"), "utf8");
  assert.match(cff, new RegExp(`version:\\s*"${pkg.version.replace(/\./g, "\\.")}"`));
  assert.equal(mkt.plugins[0].versions[0].version, pkg.version);
  assert.ok(cli.includes(`CLIENT_VERSION = '${pkg.version}'`));
  assert.ok(idx.includes(`PLUGIN_VERSION = '${pkg.version}'`));

  const hostMod = await import("../index.js");
  const routes = new Map();
  hostMod.apply({
    sessions: { get: () => null },
    agents: { list: () => [], get: () => null },
    sessionController: { async create() {} },
    connection: { fetch: { register(s) { routes.set(s.path, s); return () => {}; } } },
    get: () => undefined,
    on: () => () => {},
    effect(fn) { fn(); },
  });
  const createR = routes.get("/api/marginalia/session");
  const linkR = routes.get("/api/marginalia/link");
  const circ1 = await createR.fetch(new Request("http://localhost/api/marginalia/session", { method: "POST", body: JSON.stringify({ mainSessionId: "marginalia-abc" }) }));
  assert.equal(circ1.status, 400);
  const circ2 = await linkR.fetch(new Request("http://localhost/api/marginalia/link", { method: "POST", body: JSON.stringify({ sideSessionId: "marginalia-1", mainSessionId: "marginalia-1" }) }));
  assert.equal(circ2.status, 400);
  const relay = await createR.fetch(new Request("http://localhost/api/marginalia/session", { method: "POST", headers: { "x-dsh-via": "relay" }, body: JSON.stringify({ mainSessionId: "main-1" }) }));
  assert.equal(relay.status, 403);
});
