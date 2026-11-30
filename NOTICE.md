# NOTICE

Bemo Downloader is a modified version of LibreGet.

- Upstream project: LibreGet (https://github.com/OpenSelena/omniget)
- Upstream copyright: the LibreGet authors / OpenSelena
- License: GNU General Public License v3.0 (see LICENSE)
- This build is distributed under GPL-3.0 as well. Its complete corresponding source is this
  repository.

Modifications made for this build:
1. Product identity replaced (name, icons, colours, interface wording, installer naming, app
   identifier `com.bemo.downloader`).
2. The automatic update mechanism was removed: the updater plugin, its settings UI, its endpoints and
   the update-signature artifacts are gone. The app does not check for or install updates.
3. Links and feeds pointing at the upstream project's community and release channels were removed
   (Telegram channel, upstream GitHub buttons, in-app announcement feed, remote changelog fetch).
4. No functional features were removed or altered.

The LibreGet name, logomarks and mascot artwork remain the property of the LibreGet authors and are
not claimed by this project.
