# Browser verification
Status: the project owner reported successful Chrome installation and use after selecting dist. The complete manual checklist below has not yet been performed by the development agent. Unit checks are separate from these integration checks. Do not mark items passed without observing them in an actual Chrome installation.

- [ ] Load `dist` through chrome://extensions with Developer mode; no manifest/service-worker errors.
- [ ] Pin and open popup; verify 400px width, scrolling, empty state and local icons.
- [ ] Add @work with an HTTP(S) destination. Close/reopen popup and restart Chrome; confirm persistence.
- [ ] Type qr + Space/Tab + work + Enter; confirm correct current-tab navigation.
- [ ] Confirm @work after qr works; @WORK works with insensitive matching; surrounding whitespace is ignored.
- [ ] Confirm matching suggestions and safely escaped names containing <, > and &.
- [ ] Confirm qr unknown opens settings, without arbitrary destination navigation.
- [ ] Search ordinary text and bare unknown @keywords; confirm unchanged search provider/results.
- [ ] Edit a destination and keyword without reloading extension; old keyword stops working immediately.
- [ ] Toggle individual/global routing; confirm disabled routes cannot resolve. Re-enable to recover.
- [ ] Save current page from popup on regular web page; verify title/URL prefill. Try chrome:// page; see useful error.
- [ ] Confirm duplicates and unsafe URLs fail visibly, and delete cancel preserves data.
- [ ] Confirm per-shortcut new foreground tab, Chrome explicit foreground disposition and background disposition.
- [ ] Open popup/options together and change data; verify live updates and no lost writes.
- [ ] Stop/restart service worker via extension inspector; verify routing still works from storage.
- [ ] Export; inspect JSON; import with skip, replace and cancel; malformed/future-version files fail atomically.
- [ ] Test conflicting case-sensitive routes when switching matching mode/import settings; no silent loss.
- [ ] Navigate using keyboard only; verify dialog focus, Escape, focus return and visible focus states.
- [ ] Verify light/dark/system themes and options page on narrow windows.
- [ ] Exercise missing/closed originating tab and worker errors; normal browsing remains usable.
- [ ] Confirm no search interception, new-tab override, network telemetry, remote assets or extra host permissions.
