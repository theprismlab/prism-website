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

// What the API says about each submission type, keyed by type (e.g. 'MTS'):
//   name            the type's current screen (e.g. 'MTS035')
//   status/message  whether that screen accepts submissions (OPEN, CLOSE, MAX_CAPACITY, ...)
//                   and the message to show when it doesn't
export const useScreenStatusStore = defineStore('screenStatus', {
  state: () => ({
    types: {},
    loaded: false,
    error: null,
    request: null,
  }),
  getters: {
    // The type's record ({ name, status, message, ... }), or null for an unknown/empty type.
    screenFor: (state) => (screenType) =>
      screenType ? (state.types[screenType.toUpperCase()] ?? null) : null,
    // For routes with only :screenType (instructions): is it a known type?
    typeRouteState() {
      return (screenType) => {
        if (this.error) return invalid(this.error);
        if (!this.loaded) return LOADING;
        if (this.screenFor(screenType)) return VALID;
        return invalid(`'${screenType}' is not a valid screen type. Please select one from the menu`);
      };
    },
    // For routes with :screenType and :screen (forms): is it the type's current screen, and is
    // its window OPEN? A closed window is 'invalid' with the API's message.
    screenRouteState() {
      return (screenName, screenType) => {
        if (this.error) return invalid(this.error);
        if (!this.loaded) return LOADING;
        const screen = this.screenFor(screenType);
        if (!screenName || screen?.name !== screenName) {
          return invalid(
            `Screen '${screenName}' is not associated with submission type '${screenType}'`,
          );
        }
        return screen.status === 'OPEN' ? VALID : invalid(screen.message);
      };
    },
  },
  actions: {
    // Fetches once; every caller gets the same request. A failure isn't retried: the route
    // checks above report LOAD_ERROR, which asks the user to refresh.
    load(apiUrl) {
      this.request ??= getSubmissionScreenInfo(apiUrl)
        .then((data) => {
          // Keyed by type, e.g. { AIR: {...}, MTS_SEQ: {...} }.
          this.types = Object.fromEntries(
            Object.entries(data ?? {}).map(([type, info]) => [
              stripSeqSuffix(type).toUpperCase(),
              info,
            ]),
          );
          this.loaded = true;
        })
        .catch((e) => {
          console.error('Failed to load screen info', e);
          this.error = LOAD_ERROR;
        });
      return this.request;
    },
  },
});
