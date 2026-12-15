<template>
  <page>
    <page-section width="wide">
      <prism-page-title>Instructions</prism-page-title>
      <screen-not-found />
      <p class="prism-text-body-large">Select a screen from the menu to view instructions.</p>
    </page-section>
  </page>
</template>

<script>
  import ScreenNotFound from '../ScreenNotFound.vue';

  // Also serves /submission-hub/instructions/not-found (see ScreenNotFound.vue).
  export default {
    name: 'InstructionsIndex',
    components: { ScreenNotFound },
  };
</script>
