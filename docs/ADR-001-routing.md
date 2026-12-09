# ADR 001: Supported omnibox routing; exclude search interception
Date: 2026-12-09. Status: accepted.

## Investigation
Chrome’s current Omnibox API requires `omnibox.keyword` in the manifest. It does not register an arbitrary dynamic set of native address-bar triggers. Users activate the fixed `qr` keyword and then enter any saved shortcut. This officially supported mode provides per-keystroke suggestions, an input-entered event and current/foreground/background disposition.

A search-page observer could inspect top-level `https://www.google.com/search?q=...` navigation using webNavigation, decode the query once with URLSearchParams, and compare the complete query against enabled local shortcuts. It would require additional observation permissions, strict host/frame filtering, explicit opt-in, deduplication and loop guards. Such an event is not a guaranteed pre-network blocking interception: a search request may already have reached Google. Chrome Web Store guidance states that extensions changing the default search experience without Settings Overrides are subject to removal. Narrow opt-in does not establish a policy exception. This approach is therefore unsuitable for this distributable build and has no runtime implementation, permissions or enabling control. No claim of actual Chrome testing of direct mode is made.

A custom new tab input could resolve @keywords locally, but changing new tabs adds installation behavior and search-provider responsibilities. Defer it outside the MVP.

## Decision and consequences
Ship only `qr` → Space/Tab → `gr` → Enter, including suggestions, case/whitespace normalization and explicit tab dispositions. Bare @gr is not promised. Unknown commands open extension settings. Normal browser searches are untouched. Keep directNavigationEnabled as a reserved false schema field; imports cannot enable it. Do not change default search or new tab settings. Use only storage and activeTab permissions. Tabs navigation itself requires no tabs permission.

## Primary sources consulted
- https://developer.chrome.com/docs/extensions/reference/api/omnibox — manifest activation, suggestions and disposition.
- https://developer.chrome.com/docs/extensions/reference/api/tabs — most tab navigation requires no permission; activeTab grants temporary sensitive page metadata access.
- https://developer.chrome.com/docs/extensions/reference/api/webNavigation — navigation events, permissions and event order.
- https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/events — top-level synchronous listener registration.
- https://developer.chrome.com/docs/webstore/program-policies/quality-guidelines-faq — search experience modification and supported APIs.

Reassess policy and API support before publishing to the Chrome Web Store. Local unpacked installation is the current delivery target, not a claim of Store approval.
