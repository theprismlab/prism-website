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
  <!-- 'failed': nothing; the submissions layout shows the load error. -->
  <slot v-else-if="screenState.state === 'valid'" />
</template>

<script>
  import { useSubmissionWindowStore } from './submission-window-store.js';

  // Wraps the form page: a spinner while the submission window info loads, an error alert when
  // the window isn't open (with the API's message), nothing if the info failed to load (the
  // layout reports that), and otherwise the form. The type and screen name have already been
  // checked by the router (checkScreenRoute), so an unknown type or wrong screen name never
  // gets this far.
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
