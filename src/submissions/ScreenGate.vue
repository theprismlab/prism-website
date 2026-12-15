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
  <div v-else-if="screenState.state === 'loading'" class="d-flex justify-center pa-8">
    <v-progress-circular indeterminate color="primary" />
  </div>
  <slot v-else />
</template>

<script>
  import { useSubmissionWindowStore } from './submission-window-store.js';

  // Wraps a screen-specific page and shows an error alert instead of it when the route's
  // screen is invalid. Which check runs depends on the props:
  //
  // - `screen-type` only (instructions pages): is it a type the API knows? This check never
  //   blocks: the page renders while the store loads and if the fetch fails.
  // - `screen-type` and `screen-name` (the form): is it the type's current screen with an open
  //   window? A spinner shows until the store has loaded.
  export default {
    name: 'ScreenGate',
    props: {
      screenType: { type: String, required: true },
      screenName: { type: String, default: null },
    },
    setup() {
      return { windowStore: useSubmissionWindowStore() };
    },
    computed: {
      screenState() {
        return this.screenName
          ? this.windowStore.screenRouteState(this.screenName, this.screenType)
          : this.windowStore.typeRouteState(this.screenType);
      },
    },
    mounted() {
      this.windowStore.load(import.meta.env.VITE_API_URL);
    },
  };
</script>
