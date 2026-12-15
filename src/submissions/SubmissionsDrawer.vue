<template>
  <v-navigation-drawer
    v-model="drawer"
    :rail="rail"
    :mobile="false"
    app
    location="left"
    width="260"
    :order="1"
  >
    <v-list density="comfortable" nav>
      <v-list-item
        v-for="item in items"
        :key="item.id"
        :to="item.route"
        :title="rail ? undefined : item.title"
        :prepend-icon="item.icon"
        :active="isItemActive(item)"
        active-class="active-menu-item"
        lines="one"
      />
    </v-list>
  </v-navigation-drawer>
</template>

<script>
  import { useFormProgressStore } from './store';
  import { useSubmissionWindowStore } from './submission-window-store.js';

  export default {
    name: 'SubmissionsDrawer',
    setup() {
      return {
        formStore: useFormProgressStore(),
        windowStore: useSubmissionWindowStore(),
      };
    },
    data() {
      return {
        drawer: true,
      };
    },
    mounted() {
      this.windowStore.load(import.meta.env.VITE_API_URL);
    },
    watch: {
      // Remember the last screen type so the Instructions/Forms links keep it on pages whose
      // URL has none (e.g. the overview).
      '$route.params.screenType': {
        immediate: true,
        handler(screenType) {
          this.formStore.setLastScreenType(screenType);
        },
      },
    },
    methods: {
      isItemActive(item) {
        if (item.activePrefix) return this.$route.path.startsWith(item.activePrefix);
        return this.$route.path === item.route;
      },
    },
    computed: {
      screenType() {
        return this.$route.params.screenType || this.formStore.lastScreenType;
      },
      resolvedScreenName() {
        return this.windowStore.currentScreenFor(this.screenType)?.name;
      },
      isSubSection() {
        const path = this.$route.path;
        return (
          path.startsWith('/submission-hub/instructions') ||
          path.startsWith('/submission-hub/forms')
        );
      },
      rail() {
        return this.$vuetify.display.xs || this.isSubSection;
      },
      items() {
        return [
          {
            id: 'overview',
            title: 'Overview',
            route: '/submission-hub/overview',
            icon: 'mdi-layers-outline',
          },
          {
            id: 'instructions',
            title: 'Instructions',
            route: this.screenType
              ? `/submission-hub/instructions/${this.screenType}`
              : '/submission-hub/instructions',
            icon: 'mdi-information-variant-box-outline',
            activePrefix: '/submission-hub/instructions',
          },
          {
            id: 'forms',
            title: 'Forms',
            route: this.resolvedScreenName
              ? `/submission-hub/forms/${this.screenType}/${this.resolvedScreenName}`
              : '/submission-hub/forms',
            icon: 'mdi-file-document-outline',
            activePrefix: '/submission-hub/forms',
          },
          {
            id: 'quote-po',
            title: 'View Quote & Upload PO',
            route: '/submission-hub/quote-and-po',
            icon: 'mdi-invoice-import-outline',
          },
        ];
      },
    },
  };
</script>
<style scoped>
  .v-list-item--nav {
    border-radius: 40px !important;
    transition:
      background-color var(--prism-transition-fast),
      color var(--prism-transition-fast);
  }
  .v-list-item--nav:hover {
    background-color: var(--prism-color-primary-lighter);
    color: var(--prism-color-primary);
  }
  :deep(.v-list-item--nav:hover > .v-list-item__overlay) {
    opacity: 0 !important;
  }
  :deep(.v-list-item__prepend > .v-icon ~ .v-list-item__spacer) {
    width: 12px !important;
  }
</style>
