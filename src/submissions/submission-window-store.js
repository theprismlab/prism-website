import { defineStore } from 'pinia';
import { getSubmissionScreenInfo } from '@/utils/api.js';

const LOAD_ERROR =
  "We couldn't load screen information. Please refresh the page or try again later.";

// Route-check results. `state` is 'loading' | 'valid' | 'invalid'; `message` explains 'invalid'.
const LOADING = { state: 'loading', message: null };
const VALID = { state: 'valid', message: null };
const invalid = (message) => ({ state: 'invalid', message });

// Some types come back from the API with a '_SEQ' suffix (e.g. 'MTS_SEQ'); store them as the
// plain type ('MTS').
function stripSeqSuffix(type) {
  return type.endsWith('_SEQ') ? type.slice(0, -'_SEQ'.length) : type;
}

// Submission window status from the API: whether a screen can take submissions right now.
// Keyed by screen type (e.g. 'MTS'); each type has one current screen:
//   name           the current screen's name (e.g. 'MTS035')
//   windowStatus   its submission window status: OPEN, CLOSE, MAX_CAPACITY, ...
//   windowMessage  the API's message for that status, shown when the window isn't OPEN
//
// Not to be confused with screen status (scheduled, in progress, data delivered), which is a
// screen's place in its lifecycle and lives in schedule.js.
export const useSubmissionWindowStore = defineStore('submissionWindow', {
  state: () => ({
    types: {},
    loaded: false,
    error: null,
    request: null,
    testOpenWindows: {}, // set by openWindowForTesting; takes precedence over `types`
  }),
  getters: {
    // Every screen type the API knows, in the API's order. Empty until loaded. The API is the
    // only authority on which types exist; nothing in the frontend keeps its own list.
    screenTypes: (state) => Object.keys(state.types),
    // Is this a screen type the API knows? False until loaded.
    knowsType: (state) => (screenType) =>
      !!screenType && Object.hasOwn(state.types, screenType.toUpperCase()),
    // The type's current screen ({ name, windowStatus, windowMessage }), or null.
    currentScreenFor: (state) => (screenType) => {
      if (!screenType) return null;
      const type = screenType.toUpperCase();
      return state.testOpenWindows[type] ?? state.types[type] ?? null;
    },
    // The one rule for "can this screen take submissions now": it's its type's current screen
    // and that window is OPEN. The forms, the schedule table and the Start Form button all use
    // it, so they always agree.
    isWindowOpen() {
      return (screenName, screenType) => {
        const screen = this.currentScreenFor(screenType);
        return !!screenName && screen?.name === screenName && screen.windowStatus === 'OPEN';
      };
    },
    // For instructions routes (:screenType only): is it a known type? Permissive: the pages
    // are static, so this is 'valid' while loading and when the fetch failed (we can't check,
    // so we don't block). It's 'invalid' only once the API has answered and the type isn't
    // there.
    typeRouteState() {
      return (screenType) => {
        if (!this.loaded || this.knowsType(screenType)) return VALID;
        return invalid(
          `'${screenType}' is not a valid screen type. Please select one from the menu`,
        );
      };
    },
    // For form routes (:screenType/:screenName): is it the type's current screen, and is its
    // window open? Strict: 'loading' until the fetch finishes, 'invalid' if it failed. A
    // closed window is 'invalid' with the API's message.
    screenRouteState() {
      return (screenName, screenType) => {
        if (this.error) return invalid(this.error);
        if (!this.loaded) return LOADING;
        const screen = this.currentScreenFor(screenType);
        if (!screenName || screen?.name !== screenName) {
          return invalid(
            `Screen '${screenName}' is not associated with submission type '${screenType}'`,
          );
        }
        return this.isWindowOpen(screenName, screenType) ? VALID : invalid(screen.windowMessage);
      };
    },
  },
  actions: {
    // Fetches once; every caller gets the same request. A failure isn't retried:
    // screenRouteState reports LOAD_ERROR, which asks the user to refresh.
    // `loaded` stays false on failure, so typeRouteState stays permissive.
    load(apiUrl) {
      this.request ??= getSubmissionScreenInfo(apiUrl)
        .then((data) => {
          // The API's response is keyed by type, e.g. { AIR: {...}, MTS_SEQ: {...} }, with
          // each entry's window status and message in `status` and `message`.
          this.types = Object.fromEntries(
            Object.entries(data ?? {}).map(([type, info]) => [
              stripSeqSuffix(type).toUpperCase(),
              { name: info?.name, windowStatus: info?.status, windowMessage: info?.message },
            ]),
          );
          this.loaded = true;
        })
        .catch((e) => {
          console.error('Failed to load submission window info', e);
          this.error = LOAD_ERROR;
        });
      return this.request;
    },
    // For testing: treat screenName as its type's current screen with an OPEN window, whatever
    // the API says. Lasts until the page is reloaded.
    openWindowForTesting(screenName, screenType) {
      this.testOpenWindows[screenType.toUpperCase()] = {
        name: screenName,
        windowStatus: 'OPEN',
        windowMessage: null,
      };
    },
  },
});

// In dev builds, open a window from the browser console:
//   openSubmissionWindow('MTS036', 'MTS')
if (import.meta.env.DEV) {
  window.openSubmissionWindow = (screenName, screenType) =>
    useSubmissionWindowStore().openWindowForTesting(screenName, screenType);
}
