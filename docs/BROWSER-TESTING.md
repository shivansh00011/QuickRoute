# Browser testing — QuickRoute 1.1.0

Export a backup before testing. Use the repository dist/ for Chromium, or load dist-firefox/manifest.json temporarily through Firefox about:debugging. Disable other QuickRoute copies while testing so qr has one owner.

## Where the new controls are

- **Add open tabs** is next to Save current page in the popup and below search in settings.
- **Edit → Tab behavior** contains reuse, pinning, and a named group, plus the existing new-tab preference.
- The route list shows a compact summary of its tab behavior.
- Add open tabs shows all eligible tabs in the current window. Browser-highlighted tabs are preselected. Use Select all for automatic suggested keywords, or edit individual names/keywords before saving.

## Test each feature

Every address-bar test uses **qr → Space or Tab → keyword → Enter**. Bare `@keyword` still does not activate QuickRoute.

### 1. Switch to an existing destination

1. Add a route named Demo, keyword `@demo`, URL `https://example.com/`.
2. Leave **Switch to an already-open destination** checked.
3. Open `https://example.com/` in a tab, then move to another page.
4. Enter `qr`, Space, `demo`, Enter. Expect the existing Example tab to gain focus, with no extra tab and no URL reload.
5. Move the Example tab to another normal window. Repeat: its window should gain focus.
6. With copies in both windows, expect the match in the originating window to be preferred. Within that window, an active match is preferred, then the most recently accessed one.
7. Turn reuse off and **Open in a new tab when no match exists** on. Repeat: expect a fresh tab.
8. Exact normalized URLs are compared: query strings, fragments and non-root trailing slashes remain distinct. Private and regular tabs are not reused across contexts. Firefox cookie-store IDs, when supplied by the browser, are also compared. New Firefox tabs use the browser's normal default container; per-shortcut container selection is not included.

### 2. Create shortcuts from many open tabs

1. Open several ordinary HTTP(S) pages in one window. Optionally select multiple tabs in the browser tab strip (Cmd/Ctrl/Shift-click).
2. Open QuickRoute → **Add open tabs**. Expect browser-selected tabs to be preselected.
3. Select more pages, or click **Select all**. Suggested keywords should be valid and unique. Similar titles get numeric suffixes.
4. Edit one name and keyword. Click **Add N shortcuts**. Expect all chosen routes together, and all original tabs to remain open. New routes have reuse and new-tab behavior enabled.
5. Browser-internal pages, unsafe URLs and duplicate open URLs are skipped, with counts shown. Already-saved pages are marked and skipped when adding individual shortcuts; they can be selected for a group shortcut. Refresh tabs rescans the current window.
6. Try making two selected keywords identical or blank. Expect an error and **no partial save**. Fix them and retry.
7. Cancel a review. Expect no new routes. Export/import a backup after a successful batch and verify the new routes remain usable.

### 3. Open pinned

1. Add a route `@pin` to `https://example.org/`. Check **Open as a pinned tab**.
2. Run `qr pin`. Expect a pinned tab, leaving an unrelated current page in place.
3. Run it again with reuse enabled. Expect the same pinned tab; an existing unpinned URL match should be pinned.
4. Turning pinning off stops pinning new destinations; it does not automatically unpin an existing reused tab.

### 4. Open in a group

1. Add a route `@group` to `https://example.net/`. Leave pinning off and enter **Work** in **Tab group**.
2. Run `qr group`. Expect a new tab in a group named Work.
3. Add a different destination with the same group name. Expect it to join Work in the same destination window, not create another Work group.
4. Close the group, then run a route again. Expect a new Work group.
5. If the destination already exists in another window, expect it to stay there and use/create Work in that window. Reused grouped tabs are expanded for foreground activation.
6. Existing group names are suggested in the editor. Names are matched exactly; renaming/deleting a group causes the saved name to be created again on the next command.
7. Check **Open as a pinned tab**. Expect the group name to clear and grouping to become disabled. Browser pinned tabs cannot belong to groups. Undo group choice removes a saved opening-group preference without moving existing tabs.

## Additional checks

- Trigger a supported background-tab command from the address bar: an existing match should not steal focus; a newly opened tab should stay in the background. A named group should not be forcibly expanded by a background command.
- Try both a popup route click and an address-bar command. Both use the same background routing path and preferences.
- Disable one route, then global Routing. Disabled routes must not navigate.
- Edit a destination and invoke it without reloading. Expect the latest saved route.
- Test popup scrolling and keyboard access (Tab, Shift+Tab, Space, Escape). Large tab lists scroll inside the bulk review; the dialog itself also scrolls on small windows.
- Test JSON export/import: reuse, pin and group settings must survive. Invalid group/pin combinations must be rejected atomically.
- Watch extension errors: Edge/Chrome extension details → service worker Inspect; Firefox about:debugging → Inspect. If you report a problem, include browser/version, route settings, steps and errors, with private URLs removed.

## Build and verification

From this source checkout, use Node.js 24.14.1 (see .nvmrc):

```sh
npm ci
npm test
npm run build:all
```

Outputs: `dist/` for Chromium and `dist-firefox/` for Firefox. Firefox's manifest uses a module background event page and the browser namespace; Chromium keeps its Manifest V3 service worker. Production builds contain all executable code locally.

Verified during this change: strict TypeScript checking, 126 tests (routing, state/backup validation, bulk creation, actual background message handling, and React UI interactions), and both production builds. Browser APIs are mocked in automated tests. Actual installed-browser integration remains for your manual checks above. The optional web-ext lint command terminated with exit code 138 twice in this environment before producing a report, so no Firefox-lint pass is claimed.

To stop testing, disable/remove the local test copy and re-enable your published QuickRoute. Your original installation keeps its own data. Export a backup from the test copy before removing it if you want to keep test-created routes.

## New: one keyword opens an entire group

1. Open QuickRoute → Add open tabs. Tick two or more HTTP(S) pages.
2. The **Make a group** button at the top becomes enabled as soon as a page is selected.
3. Click it, enter **Work** and **@work**, then click **Save group shortcut**. This creates one saved shortcut, not individual shortcuts. Selected tabs remain as they are until you invoke the keyword.
4. Run **qr → Space → work → Enter**. Matching pages already in this window are gathered into Work and missing pages are opened. The first saved page is focused once.
5. Close some or all of those pages and repeat. Missing pages should reopen together. Repeating the command with reuse enabled should not create duplicates in that window.
6. Pages already saved as individual shortcuts are still offered for group creation. Creating a group does not remove or modify the individual shortcuts.
7. A group stays together in the window where you invoke it. Matching pages in other windows stay there; QuickRoute opens local copies instead of scattering or moving them between windows.
8. Edit the saved group to rename it, change its keyword, edit the page list (one URL per line), or turn off reuse. Export/import retains the full collection.
9. Clear selection: Make a group must be disabled. Cancel the group form: no new shortcut should be saved. A duplicate keyword or unsafe URL must be rejected without replacing any existing route.

Group names match exactly within the destination window. If that named browser group already contains unrelated pages, they are kept. A background-tab command opens the collection without switching focus. Group shortcuts cannot be pinned.

## Add an existing shortcut to a group

1. Create a saved group first using Add open tabs → Make a group, if needed.
2. Edit an individual shortcut and click **Add to a group**. The dropdown lists saved QuickRoute group shortcuts and named live browser groups in the current window. Refresh groups rescans the browser groups; saved groups stay current with local storage changes.
3. Choose a saved QuickRoute group, click **Add**, then **Save shortcut**. Both the independent shortcut and the group's keyword remain available. The shortcut's current URL is appended once to that saved group's pages, and its own opening-group preference is set to that group.
4. Run the independent keyword, then the group's keyword. Check that both work and that the group includes the added destination.
5. Selecting a live browser group sets where the independent shortcut opens. It does not invent a shared keyword for a browser group that has no saved QuickRoute group shortcut.
6. Add only stages a choice. Cancel, Escape or close the editor before Save: no group membership or shortcut changes should be saved. Undo group choice cancels a pending addition. It does not delete URLs already stored in a saved group.
7. If the selected saved group is deleted in another settings page before you save, expect an error and no partial write. Select a current group and retry. If the URL is already in that group, expect no duplicate entry.

Saved group collections contain URL snapshots. Editing/deleting an individual shortcut later does not silently change a previously saved collection; use Add and Save for its new URL, or edit the saved group's page list to remove old destinations. Pinning must be off when selecting a group.

Keyword input regression: both single and group keyword editors use a Unicode-v-compatible HTML pattern. Keywords such as @my-work_2 must validate without producing a pattern syntax error.
