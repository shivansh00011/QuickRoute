# Architecture

`popup.html` and `options.html` share the React UI in `src/main.tsx`. Vite emits the UI bundles, shared chunks, static manifest/icons and a module service worker `background.js`. Tailwind is compiled locally; custom CSS defines the compact neutral utility UI and system/light/dark themes.

- `models.ts`: versioned data types and fresh defaults.
- `validation.ts`: exact keyword format, URL validation, strict import parsing and explicit skip/replace merge. Current schema v1 fills absent setting defaults, strips unknown fields and refuses unsupported future versions. No destructive fallback for corrupt stored data.
- `resolver.ts`: browser-independent complete-command matching, omnibox shorthand and safe XML escaping. The search query helper is research/test code only, with no live listener; URLSearchParams decodes once.
- `storage.ts`: central persistence, serialized worker mutation queue and storage change subscriptions. All UI mutations travel to the worker, preventing read/modify/write races between views. Failed writes do not poison the queue. One storage item holds the validated state; storage set is the commit boundary.
- `background.ts`: registers all listeners synchronously at module initialization. Validates changes and responds with structured success/errors.
- `omnibox.ts`: reads persisted data for every command/suggestion, filters enabled shortcuts, supplies safe suggestions and honors disposition. Unknown commands open settings. No query history is stored. Worker suspension does not lose saved state; no authoritative cache requires invalidation.
- `navigation.ts`: validates the destination again, selects tab behavior, captures the originating tab before storage reads, and surfaces browser failures. No navigation observers, automatic redirects or reactive tab-update listeners exist, so there is no redirect loop or duplicate navigation-event path. Each accepted omnibox event performs exactly one tab operation. Worker errors set a visible `!` action badge, cleared on the next storage change. UI navigation failures show an alert.

Routing reads a snapshot of committed storage at resolution time. An edit committed before that read applies; an edit after resolution applies to subsequent commands. Commands in separate tabs retain their captured originating tab IDs. If the originating tab closes, navigation fails without unexpectedly creating a replacement tab.

The popup uses a native modal dialog with browser-managed focus containment, Escape dismissal and focus restoration. Labels, native checkboxes, visible keyboard focus and live error/status regions support keyboard use. The options page shares the shortcut management controls and adds import review/settings. No initial example destinations are inserted.

Testing covers pure matching, input boundaries, imported schemas, migration defaults, concurrent storage writes, tab disposition, unsafe navigation rejection and missing/closed tabs. Browser-specific behavior remains on the manual testing checklist.
