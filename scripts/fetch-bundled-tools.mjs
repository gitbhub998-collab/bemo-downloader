// Downloads the tools the installer ships next to the app binary.
//
// yt-dlp.exe is committed in src-tauri/binaries. ffmpeg and deno are too large
// for a git repository, so they are fetched here and land in the same folder
// before the bundle step runs. Existing files are left alone, so repeat builds
// do not download again.
//
// Why deno: since yt-dlp 2025.11.12, YouTube needs an external JavaScript
// runtime to solve the signature challenges. Without one, formats are limited
// and extraction is slow or fails. yt-dlp finds a runtime placed in the same
// folder as yt-dlp.exe, and the app also passes --js-runtimes explicitly.
//
// Archives are unpacked with tar (bsdtar, present on Windows runners) instead
// of PowerShell's Expand-Archive, which fails on these archives under PS7 with
// "Cannot find an overload for ExtractToDirectory".

import { createWriteStream, createReadStream } from "node:fs";
import { existsSync, mkdirSync, copyFileSync, rmSync, readdirSync, statSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

const BIN_DIR = "src-tauri/binaries";

const FFMPEG_ZIP =
  "https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip";
const DENO_ZIP =
  "https://github.com/denoland/deno/releases/latest/download/deno-x86_64-pc-windows-msvc.zip";
const DENO_SHA =
  "https://github.com/denoland/deno/releases/latest/download/deno-x86_64-pc-windows-msvc.zip.sha256sum";

async function download(url, dest) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`download failed: HTTP ${res.status} for ${url}`);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
  const size = statSync(dest).size;
  if (size < 1024 * 1024) {
    throw new Error(`download too small (${size} bytes) for ${url}`);
  }
  return size;
}

function sha256(file) {
  return new Promise((resolve, reject) => {
    const hash = createHash("sha256");
    createReadStream(file)
      .on("data", (chunk) => hash.update(chunk))
      .on("end", () => resolve(hash.digest("hex").toUpperCase()))
      .on("error", reject);
  });
}

// Unpack with tar. bsdtar reads zip; GNU tar does not, but this only ever runs
// on the Windows build runner.
function extract(zip, dest) {
  mkdirSync(dest, { recursive: true });
  const res = spawnSync("tar", ["-xf", zip, "-C", dest], { stdio: "inherit" });
  if (res.status !== 0) throw new Error(`tar -xf failed (${res.status}) for ${zip}`);
}

function findFile(dir, name) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      const found = findFile(full, name);
      if (found) return found;
    } else if (entry.toLowerCase() === name.toLowerCase()) {
      return full;
    }
  }
  return null;
}

function workDir(name) {
  const dir = join(tmpdir(), `bemo-tools-${name}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  return dir;
}

async function fetchFfmpeg() {
  const target = join(BIN_DIR, "ffmpeg.exe");
  if (existsSync(target)) {
    console.log(`[bundled-tools] ffmpeg already present at ${target}`);
    return;
  }

  const work = workDir("ffmpeg");
  const zip = join(work, "ffmpeg.zip");
  console.log("[bundled-tools] fetching ffmpeg");
  const size = await download(FFMPEG_ZIP, zip);
  console.log(`[bundled-tools] ffmpeg zip ${size} bytes, extracting`);

  extract(zip, work);
  const source = findFile(work, "ffmpeg.exe");
  if (!source) throw new Error("ffmpeg.exe not found in the archive");

  copyFileSync(source, target);
  rmSync(work, { recursive: true, force: true });
  console.log(`[bundled-tools] ffmpeg ready at ${target} (${statSync(target).size} bytes)`);
}

async function fetchDeno() {
  const target = join(BIN_DIR, "deno.exe");
  if (existsSync(target)) {
    console.log(`[bundled-tools] deno already present at ${target}`);
    return;
  }

  const work = workDir("deno");
  const zip = join(work, "deno.zip");
  console.log("[bundled-tools] fetching deno");
  const size = await download(DENO_ZIP, zip);

  // The published checksum file is not sha256sum format; the hash is the only
  // long hex token in it.
  const res = await fetch(DENO_SHA, { redirect: "follow" });
  if (!res.ok) throw new Error(`download failed: HTTP ${res.status} for ${DENO_SHA}`);
  const text = await res.text();
  const expected = (text.match(/[0-9a-fA-F]{64}/) || [])[0];
  if (!expected) throw new Error("no sha256 found in deno checksum file");
  const actual = await sha256(zip);
  if (actual !== expected.toUpperCase()) {
    throw new Error(`deno checksum mismatch: expected ${expected}, got ${actual}`);
  }
  console.log(`[bundled-tools] deno zip ${size} bytes, checksum ok, extracting`);

  extract(zip, work);
  const source = findFile(work, "deno.exe");
  if (!source) throw new Error("deno.exe not found in the archive");

  copyFileSync(source, target);
  rmSync(work, { recursive: true, force: true });
  console.log(`[bundled-tools] deno ready at ${target} (${statSync(target).size} bytes)`);
}

async function main() {
  mkdirSync(BIN_DIR, { recursive: true });
  await fetchFfmpeg();
  await fetchDeno();
}

main().catch((err) => {
  console.error(`[bundled-tools] ${err.message}`);
  process.exit(1);
});
