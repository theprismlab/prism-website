<template>
  <v-alert
    v-if="screenState.state === 'invalid'"
    type="error"
    variant="tonal"
    density="compact"
    class="mb-4"
  >
    {{ screenState.message }}
  </v-alert>
  <div
    v-else-if="!optimistic && screenState.state === 'loading'"
    class="d-flex justify-center pa-8"
  >
    <v-progress-circular indeterminate color="primary" />
  </div>
  <slot v-else :screen-state="screenState" />
</template>

<script>
  import { useScreenStatusStore } from './screen-status-store.js';

  // Wraps a screen-specific page: shows an error alert when the route's screen is invalid
  // (unknown, closed, or the screen info failed to load), otherwise renders the page.
  //
  // - Pass only `screen-type` to check a :screenType route (instructions pages).
  // - Pass `screen-type` and `screen-name` to check a :screenType/:screen route (forms).
  // - `optimistic` renders the page while the store is still loading; without it a spinner
  //   shows until the check resolves.
  export default {
    name: 'ScreenGate',
    props: {
      screenType: { type: String, default: null },
      screenName: { type: String, default: null },
      optimistic: { type: Boolean, default: false },
    },
    setup() {
      return { screenStatusStore: useScreenStatusStore() };
    },
    computed: {
      screenState() {
        return this.screenName
          ? this.screenStatusStore.screenRouteState(this.screenName, this.screenType)
          : this.screenStatusStore.typeRouteState(this.screenType);
      },
    },
    mounted() {
      this.screenStatusStore.load(import.meta.env.VITE_API_URL);
    },
  };
</script>
