# Bemo Downloader

A desktop download manager for Windows: paste a link and download video, audio, images and
files from YouTube, Instagram, TikTok, X, Facebook, Bilibili and about 1,800 other sites, plus a
built-in player, transcriber and a large toolbox of small utilities.

## Based on LibreGet

Bemo Downloader is a modified build of [LibreGet](https://github.com/OpenSelena/omniget), which is
free software under the **GNU General Public License v3.0**. The original copyright notices and the
full license text are kept in this repository ([LICENSE](LICENSE)), the source code of this build is
published here, and the changes are listed in [NOTICE.md](NOTICE.md).

In short, per GPL-3.0: you may use, study, share and modify this program; if you distribute it, you
must keep it under GPL-3.0, keep the notices, and make the source available.

## What this build changes

- New product identity: name, icons, colours and wording (Bemo Downloader).
- **Automatic updates are disabled completely.** The app never checks for, downloads or installs an
  update, and no update signature files are produced.
- Links, feeds and screens that belonged to the upstream project's community and release channels
  are removed.
- Every feature of the original is kept: downloads, player, transcriber, tools, browser extension,
  plugins and the plugin marketplace.

## Build (Windows)

Requires Node.js, pnpm, Rust 1.97.0 and the Tauri prerequisites (WebView2, MSVC build tools).

```
pnpm install
pnpm tauri build --bundles nsis
```

The installer lands in `src-tauri/target/release/bundle/nsis/`. A ready-made GitHub Actions workflow
is in `.github/workflows/build-windows.yml`.

## License

GPL-3.0. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
