<template>
  <SubmissionsDrawer />
  <InstructionsSubDrawer v-if="isInstructions" />
  <FormsSubDrawer v-if="isForms" />
  <v-main>
    <!-- <app-container wide v-if="$route.meta.breadcrumbs">
      <breadcrumbs />
    </app-container> -->
    <!-- The one place the submission window API's failure is reported. Every submissions page
         shows it, so the pages and drawers don't carry their own copies of the message. -->
    <page-section v-if="windowStore.error" width="wide" padding="6" padding-bottom="0">
      <v-alert type="error" variant="tonal" density="compact">
        {{ windowStore.error }}
      </v-alert>
    </page-section>
    <router-view />
  </v-main>
</template>

<script>
  import SubmissionsDrawer from '@/submissions/SubmissionsDrawer.vue';
  import InstructionsSubDrawer from '@/submissions/instructions/InstructionsSubDrawer.vue';
  import FormsSubDrawer from '@/submissions/forms/FormsSubDrawer.vue';
  import { useSubmissionWindowStore } from '@/submissions/submission-window-store.js';

  export default {
    name: 'SubmissionsLayout',
    components: { SubmissionsDrawer, InstructionsSubDrawer, FormsSubDrawer },
    setup() {
      return { windowStore: useSubmissionWindowStore() };
    },
    computed: {
      isInstructions() {
        return this.$route.path.startsWith('/submission-hub/instructions');
      },
      isForms() {
        return this.$route.path.startsWith('/submission-hub/forms');
      },
    },
    mounted() {
      this.windowStore.load(import.meta.env.VITE_API_URL);
    },
  };
</script>
