<template>
  <v-alert v-if="isNotFound" type="error" variant="tonal" density="compact" class="mb-4">
    <template v-if="screenType">'{{ screenType }}' is not a valid screen type.</template>
    <template v-else>Screen type not found.</template>
    Please select one from the menu.
  </v-alert>
</template>

<script>
  // The notice on the `.../not-found` pages, where the router sends a URL whose screen type the
  // API doesn't know (checkScreenType in src/router/index.js). The "pick a screen" pages include
  // it; it renders nothing on their normal URL. The screen selector opens by itself on these
  // pages because the URL has no screen type.
  export default {
    name: 'ScreenNotFound',
    computed: {
      isNotFound() {
        return this.$route.path.endsWith('/not-found');
      },
      // The type that wasn't found, passed along by the router.
      screenType() {
        return this.$route.query.screenType;
      },
    },
  };
</script>
