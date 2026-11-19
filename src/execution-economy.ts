import { createHash, randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { access, mkdir, readFile, readdir, stat, unlink, writeFile } from "node:fs/promises";
import { dirname, join, resolve, relative, isAbsolute } from "node:path";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { finished } from "node:stream/promises";
import { emitLiveEvent } from "./live-dashboard.js";

export function compactLog(raw: string, limit = 2200): string {
  const lines = raw.replace(/\u001b\[[0-9;]*m/g, "").split(/\r?\n/);
  const counts = new Map<string, number>();
  const unique = lines.filter(line => {
    const key = line.trim();
    const count = counts.get(key) || 0;
    counts.set(key, count + 1);
    return count < 1 || !key;
  });
  const failures = unique.filter(line => /FAIL|Error:|AssertionError|expected |ECONNREFUSED|AggregateError|Cannot find|Test Files|Tests\s|error TS|✗|×/i.test(line));
  const excerpt = [...new Set([...failures.slice(0, 14), ...unique.slice(-16)])].join("\n");
  return excerpt.length > limit ? excerpt.slice(0, limit - 70) + "\n[truncated; complete log on disk]" : excerpt;
}

export async function runLoggedCommand(command: string, args: string[], cwd: string, shell = false) {
  const logs = join(cwd, ".docs", "execution", "logs");
  await mkdir(logs, { recursive: true });
  const logPath = join(logs, `${Date.now()}-${randomUUID()}.log`);
  const output = createWriteStream(logPath);
  let tail = "";
  let diagnostics = "";
  let spawnError = "";
  const result = await new Promise<{ ok: boolean; exitCode: number }>((done) => {
    const child = spawn(command, args, { cwd, shell, env: { ...process.env, CI: "1", NO_COLOR: "1" } });
    const capture = (chunk: Buffer) => {
      output.write(chunk);
      const text = chunk.toString();
      tail = (tail + text).slice(-16000);
      if (/FAIL|Error:|AssertionError|expected |Cannot find|ECONNREFUSED|error TS/i.test(text)) diagnostics = (diagnostics + text).slice(0, 8000);
    };
    child.stdout?.on("data", capture);
    child.stderr?.on("data", capture);
    child.on("error", error => { spawnError = error.message; });
    child.on("close", code => done({ ok: code === 0 && !spawnError, exitCode: code ?? -1 }));
  });
  output.end();
  await finished(output);
  return { ...result, logPath, log: `${compactLog(diagnostics + "\n" + tail + "\n" + spawnError)}\nFull log: ${logPath}` };
}

const excluded = new Set([".git", "node_modules", ".docs", ".zteam", ".graphify-venv", "graphify-out", "dist", "build", "coverage", ".next", ".turbo"]);
export async function sourceFingerprint(root: string): Promise<string> {
  root = resolve(root);
  const hash = createHash("sha256");
  hash.update(JSON.stringify(Object.entries(process.env).sort()));
  async function walk(dir: string) {
    const entries = await readdir(dir, { withFileTypes: true });
    entries.sort((a,b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (excluded.has(entry.name) || entry.isSymbolicLink()) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.isFile()) {
        hash.update(path.slice(root.length)); hash.update(await readFile(path));
      }
    }
  }
  await walk(root);
  for (const folder of [".docs/specs"]) {
    try { await walk(join(root,folder)); } catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  }
  for (const file of [".docs/requirements.md",".docs/technologies.md",".docs/ui-ux.md",".zteam/config.json"]) {
    try { hash.update(file); hash.update(await readFile(join(root,file))); } catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  }
  return hash.digest("hex");
}

function lockPath(root: string, slug: string) {
  return join(root, ".docs", "execution", "locks", createHash("sha256").update(slug).digest("hex") + ".json");
}
export async function claimWriter(root: string, slug: string, token?: string): Promise<string> {
  const path = lockPath(root, slug);
  await mkdir(dirname(path), {recursive:true});
  if (token) {
    const owner = JSON.parse(await readFile(path, "utf8"));
    if (owner.token !== token) throw new Error(`Writer token does not own ${slug}`);
    return token;
  }
  const owner = { slug, token: randomUUID(), startedAt: new Date().toISOString() };
  try { await writeFile(path, JSON.stringify(owner), {flag:"wx"}); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new Error(`Writer already active for ${slug}. Wait or stop that agent and release its token before takeover.`); throw error; }
  return owner.token;
}
export async function releaseWriter(root: string, slug: string, token: string) {
  const path = lockPath(root, slug);
  const owner = JSON.parse(await readFile(path, "utf8"));
  if (owner.token !== token) throw new Error(`Cannot release another writer for ${slug}`);
  await unlink(path);
}

export async function finalVerification(root: string) {
  const fingerprint = await sourceFingerprint(root);
  const receiptPath = join(root, ".docs", "execution", "verify.json");
  const token = await claimWriter(root, "__final_verification__");
  try {
    try {
      const previous = JSON.parse(await readFile(receiptPath,"utf8"));
      if (previous.ok && previous.fingerprint === fingerprint) return { ...previous, cached:true, log:"Verification already passed for unchanged source. Full log: " + previous.logPath };
    } catch { /* No usable receipt yet. */ }
    const pkg = JSON.parse(await readFile(join(root,"package.json"),"utf8"));
    const script = pkg.scripts?.verify ? "verify" : "test";
    if (!pkg.scripts?.[script]) throw new Error("No verify/test script. Define the project verification command before completion.");
    const result = await runLoggedCommand("npm", ["run", script], root, process.platform === "win32");
    const unchanged = fingerprint === await sourceFingerprint(root);
    const receipt = { ...result, ok:result.ok && unchanged, fingerprint, command:`npm run ${script}`, at:new Date().toISOString() };
    await writeFile(receiptPath, JSON.stringify(receipt,null,2));
    await emitLiveEvent({appRoot:root,stage:"verification",status:receipt.ok?"done":"error",message:receipt.ok?"Final verification passed":"Final verification failed; see execution log"});
    return {...receipt, cached:false, log: unchanged ? result.log : "Source changed during verification; rerun is required.\n" + result.log};
  } finally { await releaseWriter(root,"__final_verification__",token); }
}

export async function hasCurrentVerification(root: string): Promise<boolean> {
  try {
    const receipt = JSON.parse(await readFile(join(root,".docs/execution/verify.json"),"utf8"));
    return receipt.ok === true && receipt.fingerprint === await sourceFingerprint(root);
  } catch { return false; }
}

export async function focusedCheck(root: string, slug: string, tests: string[], mode: "red" | "focused", writerToken?: string) {
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(slug)) throw new Error("Invalid slug");
  if (!tests.length) throw new Error("Explicit test paths are required. Do not silently run the whole suite.");
  const paths = tests.map(test => {
    const absolute = resolve(root,test);
    const path = relative(resolve(root),absolute);
    if (!path || path.startsWith("..") || isAbsolute(path) || path.startsWith("-")) throw new Error("Test path must be inside appRoot");
    return absolute;
  });
  for (const path of paths) await access(path);
  const token = await claimWriter(root,slug,writerToken);
  try {
    const require = createRequire(join(resolve(root),"package.json"));
    const vitestPackage = require.resolve("vitest/package.json");
    const stage = mode === "red" ? `qa-tdd-red:${slug}` : `se-implement:${slug}`;
    await emitLiveEvent({appRoot:root,stage:stage+":check",status:"start",message:`Running ${tests.length} focused test file(s)`});
    const result = await runLoggedCommand(process.execPath,[join(dirname(vitestPackage),"vitest.mjs"),"run",...paths,"--reporter=dot"],root);
    const behavioralRed = !result.ok && /AssertionError|expected .+ to /i.test(result.log) && !/Cannot find (?:module|package)|ERR_MODULE_NOT_FOUND|Unhandled Errors/i.test(result.log);
    const ok = mode === "red" ? behavioralRed : result.ok;
    const receiptPath = join(root,".docs/execution",`${slug}-${mode}.json`);
    const signature = createHash("sha256").update(result.log.split(/\r?\n/).filter(line => /FAIL|AssertionError|expected |ECONNREFUSED|Cannot find/i.test(line)).join("\n").replace(/\d+(?:\.\d+)?(?:ms|s)\b/g,"<time>")).digest("hex");
    let repeatedFailures = 0;
    try { const previous=JSON.parse(await readFile(receiptPath,"utf8")); repeatedFailures=previous.signature===signature?previous.repeatedFailures:0; } catch {}
    repeatedFailures=ok?0:repeatedFailures+1;
    const receipt = {...result,ok,mode,slug,signature,repeatedFailures,takeoverAllowed:repeatedFailures>=2};
    await writeFile(receiptPath,JSON.stringify(receipt,null,2));
    await emitLiveEvent({appRoot:root,stage:stage+":check",status:ok?"done":"error",message:ok?"Focused check met its expected result":`Focused check failed (${repeatedFailures} repeated failures); inspect short diagnostic`});
    return receipt;
  } finally { if (!writerToken) await releaseWriter(root,slug,token); }
}
