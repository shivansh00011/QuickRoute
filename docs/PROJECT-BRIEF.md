# QuickRoute — Custom Browser Keyword Navigation Extension

## 1. Project objective

Build a complete, functional, lightweight Google Chrome extension called QuickRoute that allows users to assign custom keywords to specific website URLs and navigate to those websites without going through unnecessary navigation steps.

The fundamental purpose of the extension is to reduce browsing friction and make accessing frequently visited webpages significantly faster.

For example, instead of opening GitHub, navigating to my profile, and clicking on the repositories tab, I want to type `@gr` into the Chrome address bar, press Enter, and be redirected to my GitHub repositories page.

The user must be able to create an arbitrary number of custom shortcuts, subject to reasonable browser storage and API limits.

Examples:

- `@gr` → GitHub repositories
- `@gp` → GitHub profile
- `@gm` → Gmail inbox
- `@yt` → YouTube
- `@lc` → LeetCode problems
- `@chat` → ChatGPT
- `@vc` → Vercel dashboard

These are illustrative examples. Do not hardcode the user's personal destinations.

## 2. Primary product requirements

The ideal user experience is:

1. The user opens Chrome or focuses the address bar.
2. The user types a previously configured keyword, such as `@gr`.
3. The user presses Enter.
4. The extension resolves the keyword to its saved destination URL.
5. The browser navigates directly to the destination.
6. The user does not need to click the extension icon or open a separate application.

Normal browser searches must remain unaffected.

For example, if the user searches for `machine learning tutorials`, the search should behave exactly as it normally does.

Only explicitly configured keywords should trigger navigation.

## 3. Mandatory technical feasibility investigation

Before implementing the extension, investigate the capabilities and restrictions of the latest stable Chrome extension APIs and Manifest V3.

Chrome does not provide unrestricted access to native address bar keystrokes. The Omnibox API also requires a manifest-defined activation keyword.

Do not assume that arbitrary dynamically registered omnibox keywords are supported.

Investigate the following implementations:

### Approach A — Direct keyword navigation

Investigate whether an explicitly enabled, narrowly scoped Google search navigation handler can identify an exact saved shortcut from a search URL and navigate to its destination.

For example:

Input: `@gr`

Possible generated search URL:

`https://www.google.com/search?q=%40gr`

Decode the query parameter, validate the complete query against stored shortcuts, and navigate only when there is an exact enabled match.

Important requirements:

- Restrict any observation to explicitly supported search hosts and top-level navigation.
- Do not intercept arbitrary network requests.
- Do not collect or persist normal search queries.
- Do not modify unmatched searches.
- Do not request unnecessary broad host permissions.
- Make this mode explicitly opt-in.
- Investigate Chrome Web Store search modification policies before implementing this mode.
- If this approach conflicts with current policies, do not enable it in a distributable build.
- Document any possibility of a search request reaching Google before redirection.
- Do not claim the approach works until it has been tested in an actual Chrome browser.

### Approach B — Chrome Omnibox API

Implement a reliable, officially supported fallback using `chrome.omnibox`.

Register a manifest activation keyword such as `qr`.

The user workflow becomes:

`qr` → Space or Tab → `gr` → Enter

Provide autocomplete suggestions based on saved shortcuts.

Listen to the appropriate omnibox input events and navigate to the selected destination.

Respect the tab disposition provided by Chrome.

Unknown commands should not cause unintended navigation. Provide an informative suggestion or a deliberate normal-search fallback.

### Approach C — Optional custom New Tab page

If useful, implement a lightweight custom new tab page containing a focused search input.

Within this search input:

- Typing `@gr` and pressing Enter must resolve directly to the configured destination.
- Typing normal text must perform a normal web search.
- Suggestions should appear for matching shortcuts.

Do not override the user's new tab page without clearly explaining the behavior. Prefer keeping this feature outside the initial MVP.

The exact one-command experience is the main product goal. However, prioritize supported Chrome APIs, security, privacy, and predictable behavior.

## 4. Technology requirements

Use:

- Chrome Extension Manifest V3
- React
- TypeScript with strict mode
- Vite
- Tailwind CSS
- Chrome Storage API
- Chrome Tabs API
- Chrome Omnibox API
- Vitest

Choose a compatible extension build configuration that correctly bundles the background service worker, popup, options page and manifest.

Use the appropriate Chrome API type definitions.

Do not use:

- Next.js
- External backend servers
- External databases
- Authentication
- AI APIs
- Analytics or tracking services
- Remotely hosted executable code

The extension should operate locally and remain lightweight.

## 5. Core features

### 5.1 Create shortcuts

Provide a form with the following fields:

- Shortcut name
- Keyword
- Destination URL
- Open in new tab toggle
- Enabled toggle

Example:

Name: My GitHub Repositories

Keyword: `@gr`

URL: `https://github.com/YOUR_USERNAME?tab=repositories`

When saved, the shortcut should become available immediately without restarting Chrome or manually reloading the extension.

### 5.2 Edit shortcuts

Allow users to modify all shortcut properties.

Changes should take effect immediately.

When a keyword changes, the old keyword must stop working.

### 5.3 Delete shortcuts

Allow users to delete shortcuts.

Provide an appropriate confirmation or undo mechanism.

Deleted keywords must no longer trigger navigation.

### 5.4 Search shortcuts

Allow users to search their saved shortcuts by:

- Name
- Keyword
- Destination URL

Filter the list immediately as the user types.

### 5.5 Enable and disable shortcuts

Support both an individual shortcut toggle and a global extension toggle.

Disabling a shortcut should preserve its configuration while preventing navigation.

Disabling the extension's routing functionality should restore normal search behavior.

### 5.6 Save current webpage

Provide a button called "Save current page."

When clicked, retrieve the current tab's URL and title using appropriate permissions.

Prefill the shortcut creation form.

The user should only need to choose a keyword and save it.

Use the activeTab permission where sufficient.

### 5.7 Import and export

Allow users to export all saved shortcuts and settings as a JSON file.

Allow users to import a previously exported JSON file.

Validate imported data before saving it.

Handle duplicate keywords through an explicit skip, replace or cancel decision.

Do not silently overwrite existing shortcuts.

### 5.8 Navigation preferences

Allow each shortcut to specify whether the destination opens:

- In the current tab
- In a new foreground tab

Avoid creating an unnecessary intermediate tab.

When using the omnibox integration, respect explicit tab-opening dispositions requested by the user.

## 6. Keyword matching rules

Keywords must begin with `@`.

Allow letters, numbers, underscores and hyphens after the prefix.

Examples of valid keywords:

- `@gr`
- `@github`
- `@my-repo`
- `@project_1`

Examples of invalid keywords:

- `@`
- Keywords containing spaces
- Empty strings
- Duplicate normalized keywords

Matching must be case-insensitive by default.

Trim leading and trailing whitespace.

Match the entire command rather than searching for a substring.

For example:

- `@gr` → redirect
- `@GR` → redirect
- ` @gr ` → redirect
- `@gr tutorials` → normal search
- `hello @gr` → normal search
- `@unknown` → normal search in direct search mode

Do not trigger a shortcut simply because a keyword appears somewhere inside an unrelated query.

For omnibox input, support resolving `gr` to `@gr` after the activation keyword has been entered.

Handle URL encoding correctly without repeatedly decoding already decoded values.

## 7. Data architecture

Define a Shortcut interface containing:

- id: string
- keyword: string
- name: string
- url: string
- enabled: boolean
- openInNewTab: boolean
- createdAt: number
- updatedAt: number

Define an extension settings interface containing:

- enabled: boolean
- caseSensitive: boolean
- theme: light, dark or system
- directNavigationEnabled: boolean
- schemaVersion: number

Store all data using `chrome.storage.local`.

Use a centralized storage module so UI components and the service worker do not independently implement persistence logic.

Listen for storage changes where necessary so updated shortcuts become active immediately.

Handle Manifest V3 service worker suspension and restart correctly.

Do not depend solely on in-memory state for persisted data.

Use UUIDs for shortcut IDs.

Implement sensible schema defaults and migration support for future versions.

## 8. Background service worker

The background service worker should be responsible for:

- Registering browser event listeners
- Resolving navigation commands
- Loading shortcut data
- Responding to storage changes
- Handling omnibox suggestions
- Initiating tab navigation
- Respecting global and individual enabled states
- Preventing redirect loops
- Handling runtime errors gracefully

Register required event listeners synchronously at the top level of the service worker.

Keep the matching logic independent of browser APIs so that it can be unit tested.

Create separate modules for storage, validation, command resolution, navigation and omnibox handling.

For any optional search navigation handler, ensure that only top-level navigation events from supported search hosts are processed.

Do not process embedded frames, unrelated websites or arbitrary URL parameters.

## 9. Security and privacy

This extension must be privacy-first.

- All shortcuts must remain stored locally by default.
- No telemetry.
- No external network requests initiated for analytics.
- No collection of search history.
- No unnecessary access to browsing history.
- No access to cookies or login credentials.
- No remotely hosted JavaScript.
- No use of eval or unsafe dynamic code execution.
- Do not request all_urls unless a genuinely necessary feature is explicitly approved.
- Use the minimum Chrome permissions required.

Validate every destination URL.

Only allow valid HTTP and HTTPS destinations for the initial version.

Reject unsafe or unsupported protocols, including:

- javascript:
- data:
- file:

Use the URL API for parsing and validation.

Safely escape user-provided content used in omnibox suggestions.

Prevent redirect loops, accidental multiple navigations and duplicate event processing.

Treat imported JSON as untrusted data.

Do not change the user's default search engine.

## 10. User interface design

Create a polished, minimal productivity extension.

The design should feel like a native browser utility rather than a generic AI-generated dashboard.

Design direction:

- Neutral colors
- Clean typography
- Compact spacing
- Minimal borders
- Subtle shadows
- Simple monochrome icons
- No gradients
- No excessive rounded cards
- No unnecessary animations
- Light and dark mode support

Use a popup approximately 380–420 pixels wide, with a scrollable shortcut list.

### Popup layout

Header:

- QuickRoute logo
- Product name
- Global enabled/disabled toggle
- Settings button

Below the header:

- Search shortcuts input
- Add shortcut button
- Save current page button

Shortcut list:

Each row should display:

- Website icon or local fallback icon
- Shortcut name
- Truncated destination URL
- Keyword displayed as a small keyboard-style label
- Enabled state
- Edit button
- Delete button

Add meaningful empty states.

Example:

"No shortcuts yet. Create your first shortcut and start browsing faster."

Use a compact form or modal for creating and editing shortcuts.

Support keyboard navigation, visible focus states and accessible controls.

### Options page

The settings page should contain:

- Global routing settings
- Navigation preferences
- Theme selection
- Import/export controls
- Supported activation modes
- Clear explanations of Chrome's native address bar limitations
- Extension information

## 11. Error handling and edge cases

Handle all of the following:

- Empty keyword
- Invalid keyword format
- Duplicate keyword
- Invalid destination URL
- Unsupported URL protocol
- Unknown command
- Disabled shortcut
- Disabled extension
- Missing storage data
- Corrupted imported data
- Storage failure
- Browser API failure
- Missing or closed tab
- Multiple tabs attempting navigation simultaneously
- URL encoding differences
- Redirect loops
- Chrome service worker suspension
- Extension update or reload
- User editing a shortcut while a command is being resolved

Errors must not break normal browsing.

Do not fail silently during shortcut creation or editing.

Display clear and concise error messages in the UI.

## 12. Testing requirements

Create unit tests using Vitest.

Test:

- Exact keyword resolution
- Case-insensitive matching
- Case-sensitive matching when enabled
- Whitespace normalization
- Duplicate detection
- Unknown keywords
- Disabled shortcuts
- Globally disabled routing
- URL validation
- Invalid protocols
- Encoded search query handling
- Import schema validation
- Storage operations
- Redirect prevention logic

Mock Chrome APIs where appropriate.

Perform manual browser integration testing using Chrome's Load Unpacked functionality.

Do not report browser integration tests as passed unless they were actually performed.

## 13. Implementation phases

### Phase 0 — Feasibility and planning

Investigate current Chrome APIs and search modification policies.

Create an architectural decision record explaining the chosen routing mechanism, its restrictions, permissions and tradeoffs.

Identify whether the exact `@gr` native address bar experience is technically and policy-compliant.

### Phase 1 — Project initialization

Initialize React, TypeScript, Vite and Tailwind CSS.

Configure Manifest V3.

Set up popup, background service worker and options page entry points.

Ensure that the project builds and loads into Chrome without errors.

### Phase 2 — Core shortcut engine

Implement:

- Data models
- Storage layer
- Keyword normalization
- URL validation
- Exact command resolution
- Unit tests

### Phase 3 — Browser navigation

Implement the supported omnibox integration.

Investigate and implement optional direct keyword routing only if technically appropriate and explicitly enabled.

Add redirect protection and normal-search preservation.

### Phase 4 — User interface

Implement:

- Popup
- Shortcut creation
- Shortcut editing
- Shortcut deletion
- Search
- Global toggle
- Individual toggles
- Empty states
- Error handling

### Phase 5 — Productivity features

Implement:

- Save current page
- Import/export
- Tab-opening preferences
- Settings page
- Theme support

### Phase 6 — Testing and documentation

Run unit tests, type checking and production builds.

Perform browser testing if the environment supports it.

Fix discovered issues.

Document setup, architecture, limitations, permissions and usage.

## 14. Acceptance criteria

The project is considered complete when:

1. The extension can be installed locally through Chrome's Load Unpacked feature.
2. Users can create, edit and delete custom shortcuts.
3. Supported browser commands navigate to the correct destination.
4. Normal searches remain unaffected.
5. Duplicate shortcuts are prevented.
6. Data persists after restarting Chrome.
7. Shortcut changes take effect without manually reloading the extension.
8. Global and individual toggles work correctly.
9. Unsafe URLs are rejected.
10. All unit tests pass.
11. The production build completes without errors.
12. Browser API limitations are clearly documented.
13. The extension does not require an external backend or account.
14. The UI is minimal, accessible and responsive.
15. Any experimental navigation mode is clearly distinguished from officially supported functionality.

## 15. Final deliverables

Deliver:

- Complete functional source code
- Manifest V3 configuration
- Extension popup
- Background service worker
- Options page
- Shortcut resolution engine
- Storage module
- Validation module
- Unit tests
- Extension icons
- Production build output
- README.md
- ARCHITECTURE.md
- Browser testing checklist

The README must explain:

- How to install dependencies
- How to run development builds
- How to create a production build
- How to install the extension manually
- How to create and use shortcuts
- Which navigation modes are supported
- Known limitations
- Required browser permissions and why they are needed

## 16. Development instructions

Act as a senior Chrome extension engineer.

First inspect the existing repository, if any.

Do not overwrite unrelated existing files.

Implement the project phase by phase.

Keep the code modular, maintainable and strongly typed.

Do not unnecessarily overengineer this project.

Do not introduce enterprise architecture, unnecessary abstraction layers or external infrastructure.

Do not provide only pseudocode or a conceptual explanation. Build the actual working extension.

Run available tests and builds, fix errors and clearly report any functionality that could not be verified.

The main product philosophy is:

"One keyword. One Enter. You're there."

Everything implemented should serve that objective.
