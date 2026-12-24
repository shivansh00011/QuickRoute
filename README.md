# QuickRoute

> **Version 1.1.0:** open-tab reuse, bulk shortcut creation, pinned tabs, named groups, one-keyword group collections and group membership. See CHANGELOG.txt and BUILD-INSTRUCTIONS.txt.

<img width="1774" height="887" alt="QuickRoute Keyword Navigation Banner" src="https://github.com/user-attachments/assets/5dae17fa-b3ad-4f09-93d9-46a2aca4760a" />


**Turn your frequently visited pages into short commands.**

QuickRoute is a browser extension for local keyword shortcuts and saved groups of pages. It supports Microsoft Edge, Firefox and manual Chromium installs. Save a destination as `@work`, then use Chrome’s address bar to open it:

```text
qr → Space (or Tab) → work → Enter
```

No account, backend, subscription, telemetry or setup beyond installing the extension and adding your shortcuts.

> **Address-bar activation:** type `qr`, then press Space or Tab before entering your shortcut. Typing just `@work` in the normal address bar does not activate QuickRoute.

## Contents

- [How is QuickRoute different from bookmarks?](#how-is-quickroute-different-from-bookmarks)
- [Install from a browser store](#install-from-a-browser-store)
- [Install without developer tools](#install-without-developer-tools)
- [Create and use your first shortcut](#create-and-use-your-first-shortcut)
- [Features](#features)
- [Tabs and group shortcuts](#tabs-and-group-shortcuts)
- [Settings and backups](#settings-and-backups)
- [Update or uninstall](#update-or-uninstall)
- [Troubleshooting](#troubleshooting)
- [Build from source](#build-from-source)
- [Project structure](#project-structure)
- [Privacy and permissions](#privacy-and-permissions)


## How is QuickRoute different from bookmarks?

**Both save links. QuickRoute adds a small command system for the pages you open repeatedly.** Its main benefit is choosing a memorable keyword and using it to open a specific destination.

For example, save your project dashboard as `@work`:

```text
qr → Space (or Tab) → work → Enter
```

You choose what `work` means, even if the page has a long title or URL. You can change its destination later and keep the same command.

### The practical differences

| Everyday task | Browser bookmarks | QuickRoute |
| --- | --- | --- |
| Save a page for later | Built-in bookmarks save links and organize them in folders. | Saves a name, destination and custom keyword as a route. |
| Return to a daily destination | Click a bookmark or find it through bookmark/address-bar search. Some browsers also support bookmark keywords. | Activate `qr`, enter your assigned keyword and press Enter to resolve that exact enabled route. |
| Keep frequent destinations separate | Organize them in a bookmarks folder or on the bookmarks bar. | Maintain a dedicated set of commands alongside your existing bookmarks. |
| Temporarily stop using a shortcut | Bookmark controls vary by browser; the saved link can remain in a folder. | Disable one route or pause all routing without deleting the saved routes. |
| Choose how a link opens | Use the browser's click, modifier-key or menu controls. | Save a current-tab/new-tab preference per route; explicit browser tab-opening commands take priority. |
| Move or back up saved links | Browsers provide their own bookmark import/export and, where configured, account sync. | Export/import routes and settings as JSON, with duplicate handling. There is no automatic cloud sync. |
| Get started | Already included in the browser. | Requires an extension and an initial keyword for each route. |

### Where QuickRoute helps

Use it for a small set of destinations you visit throughout the day: `@work` for a dashboard, `@repo` for a repository, or `@docs` for documentation. An individual keyword maps to one saved HTTP(S) URL; a group keyword opens a saved collection of pages together. The value is a repeatable typing habit and a dedicated place to manage those commands.

Keep using bookmarks for articles to read later, large collections, folder browsing, and built-in browser sync. The two can coexist: bookmarking a page does not create a QuickRoute route, and QuickRoute does not import or modify your browser bookmarks.

### An honest limit

Keyboard access to saved links is not a new invention. [Chrome can search bookmarks from the address bar](https://support.google.com/chrome/answer/188842?hl=en), and [Firefox already supports bookmark keywords](https://support.mozilla.org/en-US/kb/bookmarks-firefox). If those features already fit your workflow, QuickRoute may add little.

QuickRoute's distinction is combining named commands, route toggles, per-route tab preferences, bulk creation, one-keyword tab groups and JSON backups in one focused interface. It is a convenience tool for repeated navigation, not a claim that bookmarks cannot do keyboard navigation or that an extension is always faster.

> **Remember:** `qr` + Space or Tab is required. A bare `@work` in the normal address bar does not activate QuickRoute.

## Install from a browser store

- [Install for Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/quickroute/hnljohoodkllgkeedkoeonmjkjdcdjga)
- [Install for Firefox](https://addons.mozilla.org/en-US/firefox/addon/quickroute/)

Open the appropriate link in that browser and follow its installation prompts. Firefox requires desktop version 142 or later. Store versions can differ while updates are under review; check the version shown on each listing. This repository contains the 1.1.0 source and production builds.

Store-installed copies normally receive browser-managed updates. Version 1.1.0 adds tab and tab-group permissions, so the browser may ask you to review and approve the update. Existing shortcuts and version 1 backups remain compatible. Do not uninstall to update: removing an extension removes its local data. Export a backup before changing installations.

For Chrome or a local Chromium build, follow the unpacked instructions below. Unpacked copies must be updated manually.

## Install without developer tools

The repository includes a production build in **`dist/`**. You do **not** need Node.js, npm or a terminal to install that build.

### 1. Download and extract

1. Open [this repository on GitHub](https://github.com/shivansh00011/QuickRoute).
2. Click the green **Code** button, then **Download ZIP**. You can also use [this direct ZIP download](https://github.com/shivansh00011/QuickRoute/archive/refs/heads/main.zip).
3. Extract the downloaded ZIP. On macOS, double-click it. On Windows, right-click it and choose **Extract All**.
4. Move the extracted folder somewhere you will keep it, such as Documents or Desktop. Chrome loads the extension from that folder, so keep it in place after installation.

The extracted folder should contain:

```text
QuickRoute-main/
├── README.md
├── src/
└── dist/                 ← Select THIS folder in Chrome
    ├── manifest.json
    ├── background.js
    ├── popup.html
    ├── options.html
    ├── icons/
    └── assets/
```

### 2. Load it into Chrome

1. Open **Google Chrome**.
2. Enter `chrome://extensions` in the address bar and press Enter.
3. Turn on **Developer mode** in the upper-right corner.
4. Click **Load unpacked**.
5. Open the extracted `QuickRoute-main` folder and select its **`dist` subfolder**.
6. Confirm that **QuickRoute** appears in the extensions list and is enabled.

> **Important:** select `QuickRoute-main/dist`, not `QuickRoute-main`, `src`, `public` or the ZIP file. Selecting the project’s outer folder causes **“Manifest file is missing or unreadable.”** The complete installable extension is in `dist`.

### 3. Pin it for easy access

Click Chrome’s **Extensions** puzzle-piece button next to the address bar, find **QuickRoute**, then click its pin icon. Click the QuickRoute icon to manage your shortcuts.

This is a manual, unpacked installation. Updates to this copy require replacing its build files and clicking Reload. Keep a store-installed copy disabled while testing another copy so they do not compete for the qr keyword.

## Create and use your first shortcut

### Create a route

1. Click the QuickRoute toolbar icon.
2. Click **+ Add**.
3. Enter a descriptive **Name**, such as `Project dashboard`.
4. Enter a **Keyword**, such as `@work`.
5. Enter the full **Destination URL**, such as `https://example.com/dashboard`.
6. Choose whether to **Open in a new tab** and leave **Enabled** checked.
7. Click **Save shortcut**.

Choose your own destinations; QuickRoute does not insert personal accounts or preset routes.

### Open a route

1. Focus Chrome’s address bar with **Cmd+L** on macOS or **Ctrl+L** on Windows/Linux.
2. Type **`qr`**.
3. Press **Space** or **Tab** to activate QuickRoute.
4. Type **`work`** or **`@work`**.
5. Press **Enter**.

QuickRoute opens the saved destination. Matching suggestions appear while you type in `qr` mode. An unknown command opens QuickRoute settings so you can review your saved routes.

### Save the page you are already viewing

Open a regular HTTP(S) webpage, click the QuickRoute icon, then click **Save current page**. The form uses that tab’s title and URL. Choose a keyword and save.

### Keyword rules

Keywords start with `@`, followed by one or more letters, numbers, underscores or hyphens.

| Valid | Invalid |
| --- | --- |
| `@work` | `@` |
| `@my-repo` | `@my repo` |
| `@project_1` | `work` when saving a shortcut |
| `@123` | an empty keyword |

Matching ignores leading/trailing whitespace and is case-insensitive by default. `@work` and `@WORK` are the same command unless you turn on case sensitivity. The entire command must match: `@work tutorials` and `hello @work` do not resolve to `@work`.

## Features

- Reuse an already-open exact destination, preferring the current window, with per-shortcut control.
- Create shortcuts from selected open tabs in bulk, with suggested editable keywords.
- Open destinations pinned or in named browser groups.
- Save a collection of pages under one keyword that opens the entire group.
- Add an existing shortcut to a saved group while preserving its independent keyword.

- Create, edit and delete shortcuts, with deletion confirmation.
- Search routes by name, keyword or destination URL.
- Enable or disable individual routes without deleting them.
- Pause routing globally using the header’s **Routing** checkbox.
- Save the current webpage with its title and URL prefilled.
- Choose current-tab or new-foreground-tab navigation per shortcut.
- Respect Chrome’s explicit foreground/background tab-opening disposition.
- Receive address-bar suggestions after activating `qr` mode.
- Export/import a local JSON backup with explicit duplicate handling.
- Choose light, dark or system appearance.
- Apply saved changes immediately without manually reloading the extension.

## Tabs and group shortcuts

### Reuse, pinning and named browser groups

Edit a shortcut and expand **Tab behavior**. **Switch to an already-open destination** is on by default, including for older routes without an explicit reuse preference. Exact normalized URLs are compared: query strings, fragments and non-root trailing slashes remain meaningful. Individual shortcuts can switch across windows in the same private/container context, preferring the current window.

**Open as a pinned tab** creates a pinned tab or pins an existing match. Turning it off does not automatically unpin a reused tab. Pinned tabs cannot belong to groups.

Use **Add to a group** to fetch a dropdown of saved QuickRoute groups and named browser groups in the current window. Select a group, click **Add**, then **Save shortcut**. A saved QuickRoute group also receives the shortcut's URL under its shared keyword; the independent keyword is retained. A live browser-group choice sets where the individual route opens. Add stages the choice; cancelling the editor does not save it. Refresh groups rescans live groups. You can also enter a new browser-group name directly.

Group names match exactly within the destination window; missing groups are created. Group selection and pinning open a separate tab when no destination match exists, preserving an unrelated active page.

### Bulk creation from open tabs

Click **Add open tabs** in the popup or settings. Browser-highlighted tabs are preselected. Tick more pages or use **Select all**, then review/edit the suggested names and unique keywords. **Add N shortcuts** creates individual routes together. Original tabs remain open. Unsupported pages and duplicate open URLs are skipped; already-saved individual pages are marked and skipped for individual creation, but remain available for group creation. Invalid or conflicting entries do not partially save.

### One keyword for a whole collection

In **Add open tabs**, select pages and click **Make a group**. Enter a group name, such as Work, and a keyword, such as @work, then **Save group shortcut**. Run **qr → Space or Tab → work → Enter** to open the saved collection together.

A collection stays in the originating window: matching local pages are reused, missing pages open in the background, then the first saved page is focused. Matching pages in other windows remain there; local copies are opened so the collection stays together. Explicit background activation does not steal focus. Existing unrelated pages in a same-named group are kept.

Edit the saved group to rename it, change the keyword, edit its URLs (one per line), disable it, or change reuse behavior. Group URLs are snapshots: editing or deleting an individual shortcut does not silently modify a previously saved collection. Add its new URL explicitly or edit the collection to remove old pages. JSON backups include all collections and preferences.

## Settings and backups

Open the popup and click the **settings gear**.

### Preferences

- **Routing:** pause shortcut resolution globally while preserving saved data.
- **Case-sensitive keywords:** treat `@work` and `@WORK` as different commands. Turning this off fails if existing shortcuts would become duplicates; resolve those duplicates first.
- **Appearance:** choose System, Light or Dark.
- **Navigation:** edit an individual shortcut to choose whether it opens in a new tab. Explicit Chrome tab-opening commands take priority.

### Export a backup

Click **Export JSON** in settings. The downloaded file contains your shortcuts and settings. All data is local by default; there is no account-based sync between devices.

### Import a backup

1. Click **Import JSON** and select a QuickRoute backup.
2. Review the number of shortcuts.
3. Choose **Skip duplicates**, **Replace duplicates** or **Cancel**.

Imports validate the entire file before saving. Duplicate handling follows the imported case-sensitivity setting. Imported settings also apply. Invalid URLs, malformed data, unsupported schema versions and incompatible keyword collisions produce an error without partially saving the import. Files must be smaller than 10 MB.

Backups can contain private destination URLs. Store and share them with care.

## Update or uninstall

### Update a manual installation

1. Export your JSON backup before updating.
2. Download and extract the latest repository ZIP, or pull the latest source and rebuild.
3. Replace the contents of the **existing installed `dist` folder** with the new build, keeping its location unchanged.
4. Open `chrome://extensions` and click QuickRoute’s **Reload** button.
5. Check your routes. Import your backup if needed.

An unpacked extension uses its local installation path. Loading a separate copy from a new location may create a different extension instance with separate local storage. Keep the original path when updating.

### Uninstall

Open `chrome://extensions`, find QuickRoute, and click **Remove**. Export a backup first if you want to keep your routes; removing the extension removes its extension-local data.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| **“Manifest file is missing or unreadable”** | Extract the ZIP first, then select **`QuickRoute-main/dist`** in Load unpacked. The outer project folder is not installable. If building from source, run `npm run build` first. |
| **`@work` becomes a web search** | Activate QuickRoute by typing `qr` and pressing Space or Tab, then type `work` and press Enter. Bare `@keyword` activation is not supported. |
| **Unknown command opens settings** | Check that the shortcut exists, its keyword matches, its Enabled checkbox is on, and global Routing is on. Check case sensitivity too. |
| **A route opens in the wrong kind of tab** | Edit its “Open in a new tab” preference. Chrome’s explicit foreground/background tab-opening commands take priority. |
| **Save current page shows an error** | Open the popup from a regular `http://` or `https://` webpage. Restricted Chrome pages and unsupported protocols cannot be saved. |
| **Duplicate keyword error** | Choose a different keyword, or edit the existing route. Matching is case-insensitive by default. |
| **Destination rejected** | Enter a full HTTP(S) URL, including `https://`. `javascript:`, `data:`, `file:`, other protocols and URLs with embedded credentials are rejected. |
| **Source changes do not appear** | Rebuild with `npm run build`, then click Reload at `chrome://extensions`. Stored shortcut edits do not need a rebuild. |
| **No shortcuts after loading another folder** | You may have installed a separate unpacked copy. Return to the original extension instance or import your JSON backup. |
| **`!` badge on the icon** | A background operation failed. Check the route and extension errors at `chrome://extensions`; a subsequent saved change clears the badge. |
| **npm reports an unsupported Node version** | Use Node.js 22.12+; with nvm installed, run `nvm install` and `nvm use` in the project. |

If you hit an issue, [open a GitHub issue](https://github.com/shivansh00011/QuickRoute/issues) with your Chrome version, operating system, steps to reproduce, and error text. Remove private URLs or account details before sharing screenshots or backups.

## Build from source

### Requirements

- Node.js **22.12 or newer**. Development verification used **24.14.1**, pinned in `.nvmrc`.
- npm.
- Google Chrome with unpacked-extension loading available. Managed work/school browser policies may restrict this.

### Clone and build

```sh
git clone https://github.com/shivansh00011/QuickRoute.git
cd QuickRoute

# Optional, if you use nvm:
nvm install
nvm use

npm ci
npm run build:all
```

Then open `chrome://extensions`, enable Developer mode, click Load unpacked and choose the cloned project’s **`dist`** folder.

### Development commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the dependencies pinned in `package-lock.json`. |
| `npm run dev` | Continuously rebuild the extension into `dist` as source files change. |
| `npm run typecheck` | Check strict TypeScript types. |
| `npm test` | Run the Vitest unit suite. |
| `npm run build` | Run type checking and generate a production build. |
| `npm run build:firefox` | Build Firefox into `dist-firefox/` with its production Gecko ID and module background event page. |
| `npm run build:all` | Type-check and build both Chromium and Firefox. |
| `npm run preview` | Start Vite’s UI development server. Functional Chrome API behavior still requires loading the extension in Chrome. |

Reload the unpacked extension after source/build changes. No reload is needed after saving shortcut or preference changes.

The repository tracks `dist` and `dist-firefox` so non-developers can install directly from a ZIP. After changing source, rebuild and commit both updated build directories alongside the source changes.

## Project structure

```text
src/
├── background.ts     # MV3 worker, browser listeners and mutation messages
├── main.tsx          # Shared React popup/options interface
├── models.ts         # Shortcut/settings types and schema defaults
├── navigation.ts     # Safe destination handling and tab disposition
├── omnibox.ts        # Suggestions and entered commands
├── resolver.ts       # Pure exact-command matching and suggestion escaping
├── storage.ts        # Central local persistence and serialized mutations
├── validation.ts     # Keyword/URL checks and import validation
└── style.css         # Tailwind and compact light/dark UI styles
public/
├── manifest.json     # Manifest V3 configuration
└── icons/            # Local extension icons
popup.html            # Popup entry point
options.html          # Settings entry point
tests/                # Vitest unit tests
docs/                 # Routing decision, verification and browser checklist
dist/                 # Production build — load this folder in Chrome
```

Built with **Manifest V3, React, TypeScript, Vite, Tailwind CSS and Vitest**. See [ARCHITECTURE.md](ARCHITECTURE.md) for the module design and [the routing decision](docs/ADR-001-routing.md) for API/policy research.

## Privacy and permissions

QuickRoute stores shortcuts and settings in `chrome.storage.local` on your computer.

| Permission/declaration | Why it exists |
| --- | --- |
| `storage` | Persist local shortcuts and settings. |
| `activeTab` | Read the current page’s title and URL after you invoke the extension, for Save current page. |
| `tabs` | Read open tab titles/URLs for exact destination reuse and user-selected bulk creation. |
| `tabGroups` | List and manage the named groups chosen by the user. |
| `omnibox.keyword: "qr"` | Activate QuickRoute’s address-bar commands. This is a manifest declaration, not a host permission. |

The 1.1.0 build also requests `tabs` to inspect open tab titles/URLs for exact reuse and user-invoked bulk creation, and `tabGroups` to manage named groups. It does not call the browsing-history API. No host permissions, cookies access, telemetry, analytics, external favicon requests, content scripts or remote executable code. The extension uses Chrome’s Tabs API for navigation with the permissions described above. Local monogram icons avoid contacting a favicon service.

QuickRoute does not change your search provider or new tab page, observe normal searches, or intercept search requests. Opening a saved route naturally contacts the destination website.

## Firefox development and verification

The ready-to-load Firefox build is in `dist-firefox/`. For temporary local testing, disable the store copy first, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, then select `dist-firefox/manifest.json`. Temporary installs are removed on browser restart. This unsigned development build uses the production Gecko ID; do not use regular Install Add-on From File for the unsigned ZIP. Export backups before switching between store and development copies.

The Chromium manifest keeps its service worker and minimum Chrome 116. The Firefox build uses the browser namespace, a module background event page, production ID `quickroute@shivansh00011`, and Firefox 142+. Neither build includes host permissions or remote executable code. New Firefox tabs use the browser's normal default container; per-shortcut container selection is not included.

Strict TypeScript checking, **126 automated tests**, and both production builds passed for this update. Browser APIs are mocked in tests, including background routing and group operations; React/jsdom tests exercise the editors and bulk flow. These checks do not replace installed-browser testing. See [the verification report](docs/VERIFICATION.md), [browser checklist](docs/BROWSER-TESTING.md), [build instructions](BUILD-INSTRUCTIONS.txt), [release notes](CHANGELOG.txt), and [privacy policy](PRIVACY.txt).
