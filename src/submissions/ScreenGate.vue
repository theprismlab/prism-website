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

  // Wraps the form page: a spinner while the submission window info loads, an error alert when
  // the screen can't take submissions (not the type's current screen, window not open, or the
  // info failed to load), and otherwise the form. The screen type itself has already been
  // checked by the router (checkScreenType), so an unknown type never gets this far.
  export default {
    name: 'ScreenGate',
    props: {
      screenType: { type: String, required: true },
      screenName: { type: String, required: true },
    },
    setup() {
      return { windowStore: useSubmissionWindowStore() };
    },
    computed: {
      screenState() {
        return this.windowStore.screenRouteState(this.screenName, this.screenType);
      },
    },
    mounted() {
      this.windowStore.load(import.meta.env.VITE_API_URL);
    },
  };
</script>
