// Downloads the tools the installer ships next to the app binary.
//
// yt-dlp.exe is committed in src-tauri/binaries. ffmpeg is too large for a
// git repository, so it is fetched here and lands in the same folder before
// the bundle step runs. Existing files are left alone, so repeat builds do
// not download again.

import { createWriteStream } from "node:fs";
import { existsSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

const BIN_DIR = "src-tauri/binaries";
const FFMPEG_TARGET = join(BIN_DIR, "ffmpeg.exe");
const FFMPEG_ZIP = "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip";

async function download(url, dest) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`download failed: HTTP ${res.status} for ${url}`);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
}

async function main() {
  mkdirSync(BIN_DIR, { recursive: true });
  if (existsSync(FFMPEG_TARGET)) {
    console.log(`[bundled-tools] ffmpeg already present at ${FFMPEG_TARGET}`);
    return;
  }

  const work = join(tmpdir(), "bemo-ffmpeg");
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const zip = join(work, "ffmpeg.zip");

  console.log("[bundled-tools] fetching ffmpeg");
  await download(FFMPEG_ZIP, zip);

  console.log("[bundled-tools] extracting ffmpeg.exe");
  const unzip = spawnSync(
    "powershell",
    ["-NoProfile", "-NonInteractive", "-Command",
      `Expand-Archive -LiteralPath '${zip}' -DestinationPath '${work}' -Force`],
    { stdio: "inherit" }
  );
  if (unzip.status !== 0) throw new Error("Expand-Archive failed");

  const found = spawnSync(
    "powershell",
    ["-NoProfile", "-NonInteractive", "-Command",
      `(Get-ChildItem -LiteralPath '${work}' -Recurse -Filter ffmpeg.exe | Select-Object -First 1).FullName`],
    { encoding: "utf8" }
  );
  const source = (found.stdout || "").trim();
  if (!source) throw new Error("ffmpeg.exe not found in the archive");

  copyFileSync(source, FFMPEG_TARGET);
  rmSync(work, { recursive: true, force: true });
  console.log(`[bundled-tools] ffmpeg ready at ${FFMPEG_TARGET}`);
}

main().catch((err) => {
  console.error(`[bundled-tools] ${err.message}`);
  process.exit(1);
});
