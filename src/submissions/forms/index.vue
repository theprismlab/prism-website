<template>
  <page>
    <page-section width="wide">
      <prism-page-title>Forms</prism-page-title>
      <screen-not-found />
      <p class="prism-text-body-large">Select a screen from the menu to view forms.</p>
    </page-section>
  </page>
</template>

<script>
  import ScreenNotFound from '../ScreenNotFound.vue';

  // Also serves /submission-hub/forms/not-found (see ScreenNotFound.vue).
  export default {
    name: 'FormsIndex',
    components: { ScreenNotFound },
  };
</script>
