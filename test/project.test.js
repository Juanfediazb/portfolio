// Guards the promises this project makes about itself: no runtime
// dependencies, a build and a deploy that exist, and a static-only Worker.

import { describe, expect, it } from "vitest";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

const read = (rel) => readFile(path.join(PROJECT_ROOT, rel), "utf8");
const exists = (rel) =>
  stat(path.join(PROJECT_ROOT, rel)).then(
    () => true,
    () => false,
  );

describe("the project", () => {
  it("runs with no runtime dependencies", async () => {
    const pkg = JSON.parse(await read("package.json"));

    expect(pkg.dependencies ?? {}).toEqual({});
    expect(Object.keys(pkg.devDependencies).sort()).toEqual(
      ["jsdom", "prettier", "vitest", "wrangler"].sort(),
    );
  });

  it("imports nothing but Node's own modules in the server", async () => {
    const source = await read("index.js");
    const imports = [...source.matchAll(/from "([^"]+)"/g)].map(
      (match) => match[1],
    );

    expect(imports.length).toBeGreaterThan(0);
    for (const specifier of imports) {
      expect(specifier, specifier).toMatch(/^node:/);
    }
  });

  it("keeps the bar script free of imports and account calls", async () => {
    const script = await read("bar.js");

    expect(script).not.toMatch(/^\s*import\s/m);
    expect(script).not.toContain("require(");
    expect(script).not.toContain("/api/account");
    expect(script).not.toContain("data-account-link");
  });

  it("exposes the commands the pipelines call", async () => {
    const pkg = JSON.parse(await read("package.json"));

    for (const script of [
      "start",
      "dev",
      "dev:worker",
      "build",
      "test",
      "deploy",
    ]) {
      expect(pkg.scripts[script], script).toBeTruthy();
    }
    expect(pkg.scripts.deploy).toContain("scripts/deploy.mjs");
    expect(pkg.type).toBe("module");
    expect(pkg.private).toBe(true);
  });

  it("deploys static assets without the personal site's bindings", async () => {
    const config = await read("wrangler.toml");

    expect(config).toMatch(/^\[previews\]$/m);
    expect(config).toContain("[assets]");
    expect(config).toContain('directory = "./dist"');
    expect(config).not.toContain("d1_databases");
    expect(config).not.toContain("r2_buckets");
    expect(config).not.toContain("run_worker_first");
  });

  it("uses a Worker that only serves the assets", async () => {
    const worker = await read("worker.js");

    expect(worker).toContain("env.ASSETS.fetch(request)");
    expect(worker).not.toContain("/api/");
  });

  it("ships only the portfolio pages", async () => {
    const build = await read("scripts/build.mjs");

    for (const page of [
      "world.html",
      "portfolio.html",
      "experience.html",
      "education.html",
      "projects.html",
    ]) {
      expect(build, page).toContain(`"${page}"`);
    }
    for (const page of [
      "services.html",
      "blog.html",
      "account.html",
      "school.html",
    ]) {
      expect(build, page).not.toContain(`"${page}"`);
    }
  });

  it("lets Cloudflare build the site, keeping CI to tests", async () => {
    expect(await exists("wrangler.toml")).toBe(true);
    expect(await read(".node-version")).toMatch(/^\d+\s*$/);
  });

  it("writes down the settings Cloudflare builds with", async () => {
    const readme = await read("README.md");
    const name = /name = "([^"]+)"/.exec(await read("wrangler.toml"))[1];

    expect(readme).toContain(name); // the Worker name
    expect(readme).toContain("page_server"); // the root directory
    expect(readme).toContain("pnpm build"); // the build command
    expect(readme).toContain("npx wrangler deploy"); // the deploy command
  });

  it("has a Dockerfile that serves the built site", async () => {
    const dockerfile = await read("Dockerfile");
    const nginx = await read("docker/nginx.conf");

    expect(dockerfile).toContain("scripts/build.mjs");
    expect(dockerfile).toMatch(/FROM nginx:/);
    expect(nginx).toContain("404.html");
  });

  it("still has the files the scripts need", async () => {
    for (const file of [
      "portfolio.html",
      "world.html",
      "experience.html",
      "education.html",
      "projects.html",
      "style.css",
      "index.js",
      "worker.js",
      "vitest.config.js",
    ]) {
      expect(await exists(file), file).toBe(true);
    }
    for (const file of ["scripts/build.mjs", "scripts/deploy.mjs", "bar.js"]) {
      expect(await exists(file), file).toBe(true);
    }
  });
});
