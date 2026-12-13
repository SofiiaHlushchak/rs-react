# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Architecture plan (draft)

- **Did:** The student wrote a first plan after reading `docs/TASK.md`. Components: `App` (wrapped in `ErrorBoundary`), `SearchBar`, `WeatherCard`, `SavedLocations`, `ErrorBoundary`. State: `city`/`units` in `useState` in `SearchBar`; the current result, status and error in `App`; the saved list in `useReducer` + `useLocalStorage`. API calls (`geocode`, `fetchWeather`) live in `api.ts`. The search fetch and each per-item refetch run in `useEffect` with `AbortController`. Fetch errors show in a `role="alert"` message or in the item's card. Render errors go to `ErrorBoundary`. No code written yet.
- **Options considered:** The plan structure was the student's own. The student raised two questions: where the reducer should live (`App` vs `SavedLocations`), and how to fit `tempC` with imperial units. Coach gave criteria for each and pointed to reading; no pick given.
- **Decision & justification:** The plan is the student's. The saved list uses `useReducer`, the student's choice. A one-line justification was asked for this step. Reducer location and the `tempC`/imperial approach are still open, and the student is deciding.
- **Concepts explained:** Lifting state to the closest common parent. Error boundaries catch errors during render, not in event handlers.
- **TODO:** Justify `useReducer`. Decide where the reducer lives. Decide how `tempC` is stored for imperial units. Decide what triggers the search effect.

## 2026-12-13 — State tool for saved locations: `useReducer`

- **Did:** Decision only, no code yet.
- **Options considered:** `useState` vs `useReducer` for the saved-locations collection plus the per-item fetch lifecycle. Criteria: keeping add/remove/refetch consistent, expressing `idle → loading → success/error` per item, unit-testing the update logic on its own. Reading: `docs/hooks.md` → Basic Hooks / Advanced Hooks.
- **Decision & justification:** `useReducer`. Student's words: "each saved item has its own idle → loading → success/error lifecycle plus add and remove, so one pure reducer with explicit actions is easier to read and test than several useState calls."
- **Concepts explained:** —
- **TODO:** Write the reducer as a pure function with its own unit tests.

## 2026-12-13 — Where the reducer lives: `App`

- **Did:** Decision only.
- **Options considered:** `App` vs `SavedLocations`. Criteria: which components dispatch actions and which read the list, and which component is their closest common parent. Reading: React docs, "Sharing State Between Components".
- **Decision & justification:** `App`. Student's words: "it's the closest common parent of the Save button (search result) and the Remove/Refetch buttons and list (SavedLocations), so App passes locations and dispatch down as props."
- **Concepts explained:** Lifting state up to the closest common parent.
- **TODO:** —

## 2026-12-13 — Storing `tempC` for imperial units

- **Did:** Decision only.
- **Options considered:** (a) always fetch °C and convert only for display; (b) fetch in the selected units and convert to °C before saving; (c) store the value in the item's own units despite the field name. Criteria: does the stored value match the `tempC` name, is it compatible with Feature 3 ("in the selected units"), where does the conversion live and can it be tested, how does refetch behave for imperial items.
- **Decision & justification:** (b). Student's words: "fetch in the selected units to satisfy Feature 3 and convert °F to °C once in api.ts before saving, so tempC is always really Celsius, a refetch of an imperial item converts the same way, and there's one place to test."
- **Concepts explained:** —
- **TODO:** Unit-test the °F → °C conversion. Decide how the card displays temperature for imperial items.

## 2026-12-13 — Error Boundary trigger and search-effect trigger

- **Did:** Decision only.
- **Options considered:** Where the test button sits and how a click becomes a render error. What the search effect depends on. Reading: `docs/README.md` → Error Boundary; `docs/hooks.md` → `useEffect`.
- **Decision & justification:** The test button sits inside the boundary and sets `crash = true`. The component throws during render when `crash` is true, so the boundary catches it. The search effect depends on a `query` object (city, units, counter) that is set only on submit. Student's words: "typing doesn't send requests and searching the same city again still triggers a new fetch."
- **Concepts explained:** Error boundaries catch render errors, not errors thrown in event handlers.
- **TODO:** Decide how the user recovers from the fallback (retry/reset).

## 2026-12-13 — Layout and `SearchBar` (Feature 2), first review

- **Did:** The student wrote `src/types.ts` (`Units`, `Status`, `SavedLocation`, `UNITS`, an `isUnits` type guard), `src/components/SearchBar.tsx` (a controlled input and units select, submit via `<form>`, blank input blocked by a disabled button and an early return, labels linked with `htmlFor`/`id`), and the `App` layout with separate search and results sections. Coach review ran lint, format, type-check and tests, and found: `App` switched to a default export while `main.tsx` and `App.test.tsx` still use a named import (the type-check and the test fail); the smoke test still expects the old heading; formatting doesn't match `.oxfmtrc.json`; a lint error for `role="search"` on `<form>`; lint warnings for the TODO comment and for `handleSearch` scoping.
- **Options considered:** The student asked three questions. Coach gave criteria only: a placeholder `console.log` vs a clean console, a disabled button alone vs an added validation message, and mapping `UNITS` vs hard-coded `<option>`s.
- **Decision & justification:** `SearchBar` props contract — student's words: "SearchBar sends out only (city, units) on submit. The parent doesn't know about its internal state." The three questions above are still open, and the student is deciding.
- **Concepts explained:** Named vs default exports and why the import side has to match. Lint warnings vs errors in CI.
- **TODO:** Fix the export, test, format and lint findings. Answer the three open questions.

## 2026-12-13 — `SearchBar` review fixes, validation UX, component split

- **Did:** The student fixed every finding from the first review. `App` is a named export again. The heading is now "Weather Dashboard", which matches the smoke test. `role="search"` is removed. The files are formatted with `format:fix`. `handleSearch` sets a `query` state `{ city, units, requestId }`. The student also split `SearchBar` into stateless `CityField` and `UnitsSelect` after a `max-lines-per-function` warning; `SearchBar` keeps the state and the submit logic. Coach re-ran the checks: lint, format, `tsc` and tests are clean.
- **Options considered:** For the three open questions: a placeholder `console.log` vs a clean console; a disabled button vs an inline validation message; mapping `UNITS` vs hard-coded options. For `prefer-tag-over-role`: wrap the form in `<search>` or drop the role.
- **Decision & justification:** Student's words:
  - `console.log`: "removed it … because pre-commit lint and CI with zero warnings would block it anyway."
  - Validation: "kept the button enabled and show an inline role="alert" message only after an empty submit, because a disabled button can't be focused and doesn't explain why, and this way the message doesn't nag before the user tries anything and is easy to test."
  - Options: "map over UNITS plus UNIT_LABELS, so a third unit system means editing only types.ts."
  - `<search>`: tried it, but jsdom doesn't support it yet and React printed a stderr warning in tests. The student chose not to filter the console, dropped the wrapper, and kept the section labelled via `aria-labelledby` plus `aria-label="City search"` on the form.
- **Concepts explained:** The student explained default vs named exports correctly in their own words: they are separate module bindings; `import { App }` got `undefined` at runtime, which caused TS2614 and React's "Element type is invalid".
- **TODO:** Decide whether `CityField`/`UnitsSelect` get their own tests or are tested through `SearchBar`. Decide the order for the fetch step (`api.ts` first or the effect first). Nothing is committed yet.

## 2026-12-13 — Feature 2 committed; test approach for subcomponents; API layer before the effect

- **Did:** The student committed Feature 2 as `26e33d2` ("feat: add search bar with controlled city input and units selector"). Pre-commit lint and format passed. No new code in this step; three decisions made.
- **Options considered:**
  - Testing `CityField`/`UnitsSelect` on their own vs through `SearchBar`. Criteria: what the user sees, which tests break on refactor, logic the UI can't reach, coverage. Reading: RTL guiding principles (`docs/README.md`).
  - Writing `api.ts` first vs the effect first with a mock. Criteria: who defines the data contract, testability without React, speed of feedback, where the `AbortSignal` goes. Reading: Open-Meteo Geocoding and Forecast docs, `docs/hooks.md` → `useEffect`.
  - "City not found" as a thrown error vs a returned value.
- **Decision & justification:** Student's words:
  - Subcomponent tests: "test them through SearchBar the way a user does … because users see one search form and these tests won't break if I merge the components back." The false branch of `isUnits` gets a small unit test.
  - Order: "api.ts first, because the API defines the data contract." Plan: `geocode(city, signal)` and `fetchWeather(lat, lon, units, signal)` both take an `AbortSignal`; the °F → °C conversion is unit-tested with a mocked `fetch`; the effect comes next, with `api.ts` mocked.
  - Not found: `geocode` returns `null`, "because 'not found' is a normal outcome and not an exception". It throws only on network/HTTP errors. In the effect, `null` → "City "X" not found."; an aborted request is ignored; any other error → "Couldn't load the weather. Check your connection and try again." The `GeoResult | null` return type makes TypeScript force the not-found case to be handled.
- **Concepts explained:** —
- **TODO:** Write `api.ts` and its tests. The student said they saved their own `CHANGELOG.md` entry, but it is not in the file or in commit `26e33d2`; the student was told.

### Feature 2 follow-up — written by Sofiia

- Split `SearchBar` into `CityField` and `UnitsSelect` because of the `max-lines-per-function` rule; `SearchBar` keeps only the state and submit logic.
- Removed the `<search>` wrapper: jsdom doesn't support it and React printed a warning in tests. I didn't silence the console; the section is labelled via `aria-labelledby`, and the form has `aria-label`.
- Testing plan: test the inputs through `SearchBar` like a user would, plus a unit test for `isUnits` to cover the branch that can't be reached from the UI.
- API plan: write `api.ts` first, since the API defines the contract; `geocode` returns `GeoResult | null` for "not found" and throws only on network/HTTP errors.

> **2026-12-13 — Note:** The section "Feature 2 follow-up — written by Sofiia" above was written by the student directly in `CHANGELOG.md`, not through the AI-maintained record. It went in with commit `111852f`. An earlier save from a stale editor tab had briefly put an old copy of the file on disk; the student fixed this, and coach checked that all coach-written entries are intact.

## 2026-12-13 — API client `api.ts` (Features 3 and 6, data layer)

- **Did:** The student wrote `src/api.ts`. `getJson` throws `ApiError` (with the status) when `!response.ok`. Responses are typed as `unknown` and narrowed with type guards (`isRecord`, `isGeoResult`, `parseCurrent`); an unexpected shape throws `ApiError`. `geocode(city, signal?)` returns `GeoResult | null`. `fetchWeather(lat, lon, units, signal?)` requests `temperature_unit` to match the units and converts °F → °C with `fahrenheitToCelsius`. Tests: `src/api.test.ts` (12 tests, `fetch` stubbed via `vi.stubGlobal`: the 212 °F → 100 °C case, the URL parameters, a 500, a bad shape, signal forwarding, `fetchedAt` with fake timers) and `src/types.test.ts` (the false branch of `isUnits`). Committed as `111852f`. Coach re-ran the checks: lint, format, `tsc` and 15 tests pass. `pnpm coverage` is currently below the gate (statements 73.84%, lines 78.94%) because `SearchBar` has no tests yet.
- **Options considered:** The review questions: checking `response.ok`, typing without `any`/`as`, telling API values from computed values in tests, and passing the signal on to `fetch`.
- **Decision & justification:** Student's words: a mocked-`fetch` test "checks my code: how I build the URL and pass the signal, how I handle ok and error statuses, how I validate and convert the data … It can't guarantee that Open-Meteo really responds like that … For that I need a manual check in pnpm dev or the live deploy. The runtime validation in api.ts makes an API change fail loudly instead of silently."
- **Concepts explained:** `fetch` rejects only on network failure or abort, not on HTTP error statuses.
- **TODO:** Write `SearchBar` behaviour tests (coverage gate). Next step is the search effect in `App`; the shape of its loading/error state has not been decided yet.

## 2026-12-13 — `SearchBar` tests, non-JSON responses, search state shape

- **Did:** The student wrote `src/components/SearchBar.test.tsx` (4 behaviour tests with RTL + `userEvent`: Enter with a trimmed city, a click with imperial units, a whitespace-only city showing the `role="alert"` message plus `aria-invalid`/`aria-describedby`, and the error clearing while typing). `getJson` now wraps `response.json()` and throws `ApiError('Response is not valid JSON')`, except when the signal is aborted, where it rethrows the original error. The signal tests now use `expect.objectContaining`. New group "api: malformed responses" (an HTML 200 page, a body that isn't an object, `results` that isn't an array, a temperature that isn't a number). Committed as `a117167`. Coach re-ran the checks: lint, format, `tsc` and 23 tests pass. Coverage is at 95.65% statements, and all thresholds pass.
- **Options considered:** For the search state in `App`: (a) separate `useState`s, (b) one object with a status, (c) a discriminated union. Criteria: impossible states, how many setters each transition needs, TypeScript narrowing in JSX, consistency with `Status`. Reading: React docs "Choosing the State Structure" (Avoid contradictions); `docs/hooks.md` → `useEffect`.
- **Decision & justification:** (c) a discriminated union `idle | loading | success { location } | error { message }`. Student's words: "It makes impossible states like 'loading plus an old error' unrepresentable, every transition is one setState, TypeScript narrows location inside status === 'success' in JSX, and the status values match Status from types.ts." Writing the `SearchBar` tests before the effect: "I don't want to build the effect on top of a red threshold." Non-JSON: "a plain SyntaxError isn't enough, because then getJson would have two different error types for 'the server gave us something unusable'"; a cancellation is rethrown so it "never looks like a server problem".
- **Concepts explained:** StrictMode runs the dev-only mount → effect → cleanup → effect cycle. The student explained it correctly: the first request is aborted in cleanup, its `catch` sees `signal.aborted` and doesn't touch state. Planned checks: DevTools Network shows "(canceled)", and a test with a never-resolving `fetch` asserts the first signal is aborted.
- **TODO:** The search effect in `App`. Uncovered on purpose, with reasons from the student: `App.tsx:15` (placeholder, to be covered by the `App` tests), `api.ts:50` (abort during body read, to be covered by the cancellation tests), and `UnitsSelect.tsx:16` (unreachable from the UI, covered in `types.test.ts`).

## 2026-12-13 — Search effect, loading and errors (Features 3 and 6)

- **Did:** The student wrote `src/search.ts` (`SearchResult = { place, units, weather }`, the `SearchState` union, and `runSearch`, which never throws: `null` → "City "X" not found.", any error → a readable network message), `src/hooks/useWeatherSearch.ts` (an effect on `[query]` with an `AbortController`; a single `.then` gate checks `signal.aborted` before `setSearch`; cleanup aborts), `SearchResults` (an exhaustive `switch` over the union; loading is an `<output>`, errors are `role="alert"`), a stateless `WeatherCard`, and `formatTemperature`. `App` tests (7): idle, loading → Celsius, imperial → °F, not found, network error with a clean console, the stale-response race checked through the screen, and abort on unmount. A direct `api.test.ts` test covers an abort while the body is being read. The `SearchBar` tests switched to jest-dom matchers, and the manual `cleanup` was removed because `globals: true` already registers it. Committed as `c1fdb0c` and `4a7690d`; the first commit attempt was blocked by pre-commit on formatting, and the student fixed it with `format:fix`. Coach re-ran the checks: lint, format, `tsc` and 30 tests pass. Coverage is 100% statements/lines/functions and 98.27% branches.
- **Options considered:** Whether to use `SavedLocation` as the search result or a separate shape (criteria: the nested `status` contradicting the outer one, which fields exist before Save, what `api.ts` already returns). Effect dependencies; where `loading` is set; aborting between the two `await`s; how to test a stale response through the UI; two `role="alert"` elements. Reading: React docs "Choosing the State Structure", `docs/hooks.md` → `useEffect` / Custom Hooks, RTL guiding principles.
- **Decision & justification:** Student's words:
  - Result shape: not `SavedLocation`, "because id, status and error belong to the lifecycle of a saved item and only appear when the user clicks Save". `toSavedLocation(result)` comes in Feature 4.
  - Custom hook `useWeatherSearch`: extracted "so App stays small".
  - Dependencies `[query]`: "setSearch is stable, and runSearch is a module import, not a value from render."
  - Loading in the event handler: "the effect doesn't call setState synchronously and the UI switches to loading in the same render as the click."
  - Cancellation: "The only place that writes state is the .then, and it checks controller.signal.aborted first. So it doesn't matter where the abort lands."
  - `<output>` for loading: it "has the status role … built in and isn't announced as an error."
- **Concepts explained:** A test asserting "not shown" can pass just because the response hasn't arrived yet; the student found this hole in their own first version and fixed it by awaiting inside `act` and using `waitFor` before asserting. The student corrected their earlier claim about `api.ts:50`: the `App` tests mock the whole `api` module, so they can't reach it.
- **TODO:** In `api.test.ts`, the new "cancellation while reading the body" `describe` is nested inside "geocode: results"; the student is checking whether that is intended. Next is Feature 4: the reducer, the list, per-item refetch, and `useLocalStorage`.

## 2026-12-13 — Test cleanup and Feature 4 design (reducer, refetch, persistence, duplicates)

- **Did:** The student moved the accidentally nested "cancellation while reading the body" `describe` to the top level. The first fix copied the block instead of moving it, so the test ran twice; the student caught this in the verbose reporter and removed the copy. Commits `0b7dbef` and `289ef66`. Coach checked: 30 tests, every `describe` at the top level. No Feature 4 code yet; design decisions only.
- **Options considered:** Checking the signal between `geocode` and `fetchWeather` or not. Reducer action set (criteria: no contradictory item states, each transition testable as a pure function). Per-item refetch effect vs one central effect (criteria: removal mid-load, who dispatches, duplicate requests, testability). What to persist and how to treat a stored `loading` after a reload. Duplicates and the source of `id`. Reading: React docs "Extracting State Logic into a Reducer", `docs/hooks.md` → `useReducer` / Custom Hooks.
- **Decision & justification:** Student's words:
  - No extra abort check between the two calls: "When fetch gets a signal that is already aborted, it rejects right away and sends no network request … A manual check would duplicate what the platform already does."
  - "Weather code": a `describeWeatherCode(code)` map with a fallback, deferred until after the required features.
  - Actions: `added`, `removed`, `refetchStarted`, `refetchSucceeded`, `refetchFailed`. "Each action writes the whole consistent state for its status … So success without weather or error without a message can't happen." An unknown id, or `refetchStarted` on an item that is already loading, returns the same state object. Every transition gets a pure test, including a no-mutation check.
  - Refetch effect inside each `SavedLocationItem`, running while `status === 'loading'`: "The per-item effect gets cancellation on removal for free from React's lifecycle." A central effect "would need a Map of controllers keyed by id." Duplicates are prevented by the disabled button plus the reducer ignoring `refetchStarted` while loading.
  - Persistence: when reading, a stored `loading` is normalized to `success` (if cached weather exists) or `idle`, "so it's never trusted as 'in flight'."
  - `id` = `${latitude},${longitude},${units}` via `toSavedLocation(result)`. Saving the same place with the same units is a no-op, and the UI shows "Saved". Metric and imperial versions of the same city are separate items "because units are chosen per location by the spec".
- **Concepts explained:** —
- **TODO:** Open questions raised in review: how `useLocalStorage` (a `useState`-like hook) fits together with `useReducer`; where normalization lives (the generic hook vs the domain layer); how corrupted or foreign JSON in `localStorage` is handled; the effect dependencies of `SavedLocationItem`.

## 2026-12-13 — Saved-locations reducer (Feature 4) and persistence design (Feature 5)

- **Did:** The student wrote `src/savedLocations.ts`: `locationsReducer` (`added`, `removed`, `refetchStarted`, `refetchSucceeded`, `refetchFailed`), `toSavedLocation`, and `locationId`; a shared `updateItem` helper returns the same state for an unknown id or a no-op. Tests in `src/savedLocations.test.ts` (12): one per transition, duplicates, the same city with different units, ignored late results, unknown ids, and a two-item list where the untouched item stays the same reference. The state is frozen with `Object.freeze`, so any mutation throws. The student found the uncovered `: item` branch from the coverage report and added the multi-item test for it. Committed as `7561150` and `d00af67`. Coach re-ran the checks: lint, format, `tsc` and 42 tests pass. Coverage is 100% statements/lines/functions and 98.73% branches.
- **Options considered:** For `useLocalStorage` with `useReducer`: (a) a mirror hook plus a one-time read for the lazy initializer, (b) lazy `init` plus a write effect wrapped together, (c) a persistent-reducer hook. Criteria: the single source of truth, reusability (TASK.md), testing with `renderHook`. Where the `loading` normalization lives. `localStorage` as untrusted input (broken JSON, a full quota, private mode). The effect dependencies of `SavedLocationItem`. The status right after `added`.
- **Decision & justification:** Student's words:
  - (a): "The reducer is the only source of truth, and storage is a mirror that is written after every change. They can't drift, because nothing reads storage again after mount. The hook doesn't know about reducers, so it works for anything." `readStorage(key, fallback, parse)` serves as the lazy initializer of `useReducer`.
  - Normalization in `parseSavedLocations` next to the reducer: "The hook stays generic, and the domain rules sit next to the reducer and are tested as a pure function."
  - Untrusted storage: broken JSON → the fallback (an empty list); invalid items are dropped one at a time; a failing `setItem` is caught and the app keeps working in memory. "The Error Boundary is for bugs in our code, not for bad data the user can't fix."
  - Dependencies `[status, id, latitude, longitude, units, dispatch]`, all primitives: "any future action that recreates the item while it's loading would restart the request, and depending on primitives rules that out."
  - Status after `added` is `success`: "toSavedLocation copies weather from the search result … idle would claim it was never fetched." Late `refetchSucceeded`/`refetchFailed` actions are ignored unless the item is loading, "so a late result can't overwrite a newer state."
- **Concepts explained:** `Object.freeze` in ES modules (strict mode) makes a mutation throw `TypeError` instead of failing silently. Returning the same reference lets React skip the re-render.
- **TODO:** Review questions: the `as SavedLocation[]` cast after `Object.freeze` in the tests, and whether the reducer should take `readonly SavedLocation[]`; the duplicate `Weather` type (`api.ts` vs one derived from `SavedLocation`); one `it` sits outside any `describe`. Next: `useLocalStorage` + `readStorage` + `parseSavedLocations`, then the `SavedLocations` list.

## 2026-12-13 — `readStorage`, `parseSavedLocations`, `useLocalStorage` (Feature 5); reducer review fixes

- **Did:** Reducer review fixes (`23a09fe`): `locationsReducer`/`updateItem` take and return `readonly SavedLocation[]`, which removed the `as` cast in the tests. `Weather` now lives only in `types.ts` and is imported by `api.ts`, `search.ts`, `WeatherCard` and the reducer. The stray `it` is wrapped in a `describe`. Persistence (`41aa74e`, `d77f99e`): `readStorage(key, fallback, parse)` (try/catch around `getItem` + `JSON.parse`); `useLocalStorage(key, value)` mirrors the value in an effect and holds no state; `parseSavedLocations` (type guards from the new `guards.ts`, status normalization, the id recomputed from the data, duplicates removed); `isRecord` is shared with `api.ts`. Tests: `savedLocations.parse.test.ts` (7) and `useLocalStorage.test.ts` (6, including a throwing `setItem` and a clean console). Commit `41aa74e` went through with 2 lint warnings, because pre-commit blocks only errors; the student caught them in the full check and fixed them in `d77f99e`. Coach re-ran the checks: lint, format, `tsc` and 55 tests pass. Coverage is 100% statements/lines/functions and 99.11% branches.
- **Options considered:** Making the reducer state `readonly` vs keeping the cast; which `Weather` type is the source of truth; `toEqual` vs `toStrictEqual` for `error: undefined`. Review questions on the hook: the first write on mount, `dispatch` stability, trusting the stored `id`, testing a throwing `setItem`.
- **Decision & justification:** Student's words:
  - `readonly`: "immutability is guaranteed by the types, not only by Object.freeze in tests … it removed the only as from the tests and made the rule explicit."
  - `Weather` in `types.ts`: "because the SavedLocation shape is the fixed contract from TASK.md and the API only fills it."
  - Keeping `error: undefined` and `toEqual`: "since error?: string means the same thing either way, behaviour doesn't change."
  - The first write on mount is wanted: "the first write saves the cleaned version … Storage heals itself after manual edits or old formats."
  - `dispatch` goes directly into the dependencies because it is stable; a wrapper "would be a new function on every render … each rerun would abort and restart its request", so a wrapper would need `useCallback`.
  - The stored `id` is not trusted: "The reducer's duplicate check relies on id being derived from the data, so the stored copy must follow the same rule."
  - Callbacks wrapped in arrow functions: with `.filter(fn)` "if either function ever got a second optional parameter, it would silently receive the index."
- **Concepts explained:** `toEqual` vs `toStrictEqual` with `undefined` keys (explained by the student). The pre-commit hook blocks errors, not warnings; the student now runs `pnpm lint` and reads the output before every commit.
- **TODO:** Review question: `restoredStatus` keeps a leftover `error` string on items normalized to `success`/`idle`, and an empty `error: ''` counts as a message. Next: wire the reducer and `useLocalStorage` into `App`, and build `SavedLocations` with per-item refetch.

## 2026-12-13 — Saved-locations list, save, remove, per-item refetch (Features 4 and 5)

- **Did:** `d468b5f`: `normalizeRestored` keeps `error` only when the restored status is `error`, and a blank message doesn't count as an error (2 new tests). `f0202ad`: `useSavedLocations` (`useReducer` with a lazy init from `readStorage` + `useLocalStorage`); `refetchLocation` (never throws, returns the next action, following the `runSearch` pattern); `SavedLocations` (keyed by `location.id`); `SavedLocationItem` (props: `location` + `dispatch`; the effect runs while `status === 'loading'` with an abort gate; accessible names include the units); a derived "Saved" state via `isResultSaved`; shared test helpers in `src/test/utils.ts`; `App.saved.test.tsx` (save once → "Saved", survives a remount, a stored `loading` restored without a spinner or request, refetch success/failure, remove + storage, remove mid-load). Coach re-ran the checks: lint, format, `tsc` and 64 tests in 8 files pass (the student's report said 9 files). Coverage is 100% statements/lines/functions and 98.5% branches.
- **Options considered:** Review questions: the item's interface (callbacks vs `dispatch`, props drilling), stored vs derived "Saved" state, the list `key`, StrictMode with a per-item effect, checking removal mid-load on screen, testing persistence across a reload. Reading: React docs "Choosing the State Structure" (Avoid redundant state), "Preserving and Resetting State", `docs/hooks.md` → `useEffect`.
- **Decision & justification:** Student's words:
  - Leftover `error` fixed at the source: "My UI checks status === 'error', so a leftover message wouldn't be shown, but the data itself would still be contradictory."
  - Keeping the comment in the empty `catch`: "It explains intent, not what the code does."
  - The item gets only `location` and `dispatch`; "dispatch travels two levels … For two levels that's clearer than a Context, which would hide where actions come from. If the tree gets deeper, I'd move dispatch into a LocationsDispatchContext."
  - Derived "Saved": "A separate flag could drift … Now removing Kyiv brings back the Save button automatically."
  - `key = location.id`: with an index, "the cleanup would abort the other location's request … With id, removal unmounts exactly that item, and its cleanup cancels exactly its request."
  - StrictMode: "StrictMode double-runs effects only when a component mounts, not when its state changes" — the student checked in DevTools that one Refetch sends exactly one request.
- **Concepts explained:** —
- **TODO:** Test the reachable branch `SavedLocationItem.tsx:28` (an item without weather shows only its name). Next: Feature 7 (Error Boundary); placement, the fallback and recovery, and logging are still open. Then deploy.

## 2026-12-13 — Error boundaries with a crash test button (Feature 7)

- **Did:** `c42bc56`: each `<li>` gets `aria-label="<name> (<units>)"`, and the tests are scoped to one item with `within(...getByRole('listitem', { name }))`; a new test covers a saved item without weather (`SavedLocationItem.tsx:28`). `9d78d94`: `ErrorBoundary` (a class component with a `label` prop; `getDerivedStateFromError` switches to the fallback; `componentDidCatch` logs `[ErrorBoundary: <label>]` with the error and the component stack; the fallback has a "Try again" button that resets `hasError`), and `CrashTestButton` (local `shouldCrash` state, throws during render). Boundaries: around the results (with the demo button), around the saved list, and a root boundary around `App` in `main.tsx`. In `main.tsx`, `createRoot` gets `onCaughtError: () => {}` so caught errors aren't logged twice. The `AI-COACH-RULES` block in `main.tsx` is untouched; coach ran `verify-harness` and it passes. Tests: `ErrorBoundary.test.tsx` (3) and `App.boundary.test.tsx` (1: after a crash in Results, the typed city and the saved list keep working). Coach re-ran the checks: lint, format, `tsc` and 69 tests in 10 files pass. Coverage is 100% statements/lines/functions and 99.27% branches.
- **Options considered:** Placement: (a) around the whole `App`, (b) around separate regions, (c) several boundaries. Recovery: (a) "Try again" resetting the state, (b) reloading the page, (c) changing the `key`; the key question was where the `crash` state lives. Logging: `getDerivedStateFromError` vs `componentDidCatch`, React 19's `onCaughtError`, and a clean console in tests. Reading: `docs/README.md` → Error Boundary; React docs "Catching rendering errors with an Error Boundary" and the `createRoot` options.
- **Decision & justification:** Student's words:
  - (c) several boundaries: "When results crash, the search form stays outside the boundary, so the typed city is kept, and the saved list keeps working … The headings stay outside the boundaries, so the regions keep their names even when they show the fallback."
  - (a) "Try again": "the crash state lives inside the crashed subtree … after reset React mounts a fresh CrashTestButton with shouldCrash = false. If the bad state lived above the boundary, re-rendering the same children would crash again immediately. Then the right tool would be a key on the boundary."
  - Logging in `componentDidCatch` because `getDerivedStateFromError` "runs during render and must stay pure"; `onCaughtError: () => {}` "because our boundaries already log with more context … Uncaught errors still go through React's default handler." In the browser, one click leaves exactly one console entry.
  - Tests mock `console.error` and check for the boundary's own call, not the call count, because RTL's root uses React's default handler and logs too.
- **Concepts explained:** —
- **TODO:** Deploy (the host is the student's choice) and the PR description with the live link.
