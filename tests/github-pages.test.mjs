import assert from "node:assert/strict";
import { readFile, readdir, lstat } from "node:fs/promises";
import { createHash } from "node:crypto";
import test from "node:test";

const output = new URL("../dist/client/", import.meta.url);
const site = new URL(process.env.SITE_URL || "https://alisheykhzade.github.io/").href;

test("production URL, indexing and sharing metadata agree", async () => {
  const html = await readFile(new URL("index.html", output), "utf8");
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  assert.ok(html.includes(`rel="canonical" href="${site}"`));
  assert.ok(html.includes(`property="og:url" content="${site}"`));
  assert.ok(html.includes('name="robots" content="index, follow"'));
  assert.ok(!html.includes("noindex"));
  const image = html.match(/property="og:image" content="([^"]+)"/)[1];
  assert.equal(new URL(image).origin, new URL(site).origin);
  await readFile(new URL(new URL(image).pathname.slice(1), output));
  for (const match of html.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)) {
    await readFile(new URL(match[1].slice(1), output));
  }
  assert.ok((await readFile(new URL("robots.txt", output), "utf8")).includes(`${site}sitemap.xml`));
  assert.ok((await readFile(new URL("sitemap.xml", output), "utf8")).includes(`<loc>${site}</loc>`));
});

test("all public files survive unchanged and the artifact excludes internal inputs", async () => {
  const hash = (buffer) => createHash("sha256").update(buffer).digest("hex");
  async function checkFiles(directory, prefix = "") {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const relative = `${prefix}${entry.name}`;
      if (entry.isDirectory()) await checkFiles(new URL(`${entry.name}/`, directory), `${relative}/`);
      else {
        assert.ok(entry.isFile(), `Non-regular public file: ${relative}`);
        assert.equal(hash(await readFile(new URL(entry.name, directory))), hash(await readFile(new URL(relative, output))), relative);
      }
    }
  }
  await checkFiles(new URL("../public/", import.meta.url));
  const names = await readdir(output);
  for (const name of ["src", "qa", "design-plans", ".git", ".env", "AGENTS.md", "server", ".openai"]) {
    assert.ok(!names.includes(name), `Private build input deployed: ${name}`);
  }
  async function checkArtifact(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = new URL(entry.name + (entry.isDirectory() ? "/" : ""), directory);
      assert.ok(!(await lstat(file)).isSymbolicLink(), `Symlink in Pages artifact: ${entry.name}`);
      if (entry.isDirectory()) await checkArtifact(file);
    }
  }
  await checkArtifact(output);
  await readFile(new URL(".nojekyll", output));
});
