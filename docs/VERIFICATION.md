# Version 1.1.0 verification

Environment: Node.js 24.14.1, npm 11.11.0. Dependencies are pinned in package-lock.json.

- Strict TypeScript type checking: passed.
- Vitest: 126 tests passed (matching/imports/storage, tab behavior, collections, real background message handling with mocked browser/storage APIs, and React/jsdom UI flows).
- Chromium and Firefox production builds: passed.
- Manifest identity, entry points, icons, linked assets, ZIP integrity and Firefox browser namespace: checked.
- Production Gecko ID: quickroute@shivansh00011, desktop Firefox 142+. Chromium minimum: 116.
- Permissions: storage, activeTab, tabs and tabGroups. No host permissions, history API, search/new-tab overrides, telemetry or remote executable code.
- Keyword HTML patterns compile under Unicode v mode in both editors; hyphen/underscore keywords remain supported.
- Firefox server validation: 0 errors, 2 generic React DOM innerHTML warnings. Application code does not use dangerouslySetInnerHTML or assign untrusted content to innerHTML.
- Browser APIs are mocked in automated tests. A complete installed-browser regression run is not claimed. See BROWSER-TESTING.md.

Version 1.1.0 was submitted to both existing listings. At submission, Edge showed In review; Firefox showed Approved and Listed Version 1.1.0, with readable source attached. These are submission-time observations rather than a live status tracker.
