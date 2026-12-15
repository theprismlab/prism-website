<template>
  <v-select
    v-model:menu="menuOpen"
    :model-value="selectedScreenType"
    :items="screenTypes"
    :placeholder="selectedScreenType ? undefined : 'Select screen'"
    :loading="!windowStore.loaded && !windowStore.error"
    :error="!!windowStore.error"
    :no-data-text="windowStore.error ?? 'Loading screen types…'"
    hide-details
    @update:model-value="onScreenChange"
  >
    <template v-if="isFormsRoute" #item="{ item, props }">
      <v-list-item v-bind="props">
        <template #title>
          {{ item.raw }}
          <span v-if="details[item.raw].screenName" class="screen-selector__name"
            >{{ details[item.raw].screenName }}
            <span
              v-if="details[item.raw].windowStatusLabel"
              class="screen-selector__window-status"
              :style="{ color: details[item.raw].windowStatusColor }"
            >
              ({{ details[item.raw].windowStatusLabel }})
            </span>
          </span>
        </template>
      </v-list-item>
    </template>

    <template v-if="isFormsRoute" #selection="{ item }">
      {{ item.raw }}
      <span v-if="windowStore.currentScreenFor(item.raw)?.name" class="screen-selector__name">
        {{ windowStore.currentScreenFor(item.raw).name }}
      </span>
    </template>
  </v-select>
</template>

<script>
  import { useSubmissionWindowStore } from './submission-window-store.js';

  // Display order for the dropdown; a preference, not a list of what exists. The API decides
  // which types exist: types it returns that aren't listed here are appended in the API's
  // order, and listed types it doesn't return are left out.
  const SCREEN_ORDER = ['MTS', 'CPS', 'APS', 'EPS', 'AIR'];

  // How each submission window status is shown next to the screen name. Any other status is
  // shown as its raw value with underscores as spaces, in the default colour.
  const WINDOW_STATUS_DISPLAY = {
    OPEN: { label: 'OPEN', color: 'var(--prism-color-teal-accent-4)' },
    MAX_CAPACITY: { label: 'MAX CAPACITY', color: 'var(--prism-color-orange-accent-4)' },
    CLOSE: { label: 'CLOSED', color: 'var(--prism-color-red-accent-3)' },
  };

  export default {
    name: 'ScreenSelector',
    setup() {
      return {
        windowStore: useSubmissionWindowStore(),
      };
    },
    data() {
      return {
        menuOpen: false,
      };
    },
    computed: {
      isFormsRoute() {
        return this.$route.path.startsWith('/submission-hub/forms');
      },
      // Empty until the store loads (the select shows a loading bar) and if the fetch failed
      // (the select turns red and its empty menu shows the store's error; the layout shows the
      // full message).
      screenTypes() {
        const known = this.windowStore.screenTypes;
        return [
          ...SCREEN_ORDER.filter((type) => known.includes(type)),
          ...known.filter((type) => !SCREEN_ORDER.includes(type)),
        ];
      },
      // Per dropdown type: current screen name and its window status label/colour.
      details() {
        return Object.fromEntries(
          this.screenTypes.map((type) => {
            const screen = this.windowStore.currentScreenFor(type);
            const windowStatus = screen?.windowStatus;
            const display = WINDOW_STATUS_DISPLAY[windowStatus];
            return [
              type,
              {
                screenName: screen?.name,
                windowStatusLabel:
                  windowStatus && (display?.label ?? windowStatus.replace(/_/g, ' ')),
                windowStatusColor: display?.color,
              },
            ];
          }),
        );
      },
      // The URL's type (and, on the form, screen name) has already been checked by the router
      // (checkScreenRoute), so it's simply selected. On the index and not-found pages there is
      // none, and `mounted` opens the menu. Whether the screen's window is open doesn't matter
      // here: a closed screen stays selected, because the page shows the closed message.
      selectedScreenType() {
        return this.$route.params.screenType ?? null;
      },
    },
    watch: {
      // Open the menu whenever the URL has no screen type: on first render of the index and
      // not-found pages, and when the router redirects to not-found while the drawer stays
      // mounted.
      '$route.params.screenType': {
        immediate: true,
        handler(screenType) {
          if (!screenType) {
            this.$nextTick(() => {
              this.menuOpen = true;
            });
          }
        },
      },
    },
    mounted() {
      this.windowStore.load(import.meta.env.VITE_API_URL);
    },
    methods: {
      async onScreenChange(screenType) {
        // Forms routes need the type's current screen name in the URL, so wait for the store.
        if (this.isFormsRoute) {
          await this.windowStore.load(import.meta.env.VITE_API_URL);
          const screenName = this.windowStore.currentScreenFor(screenType)?.name;
          this.$router.push(
            screenName
              ? `/submission-hub/forms/${screenType}/${screenName}`
              : '/submission-hub/forms',
          );
          return;
        }

        // Instructions routes: keep the current document (test-agent or shipping) if there is
        // one; from the index or not-found page, go to the type's test agent instructions.
        const document = this.$route.params.document ?? 'test-agent';
        this.$router.push(`/submission-hub/instructions/${screenType}/${document}`);
      },
    },
  };
</script>

<style scoped>
  .screen-selector__name {
    margin-left: 8px;
    color: rgba(var(--v-theme-on-surface), 0.55);
  }

  .screen-selector__window-status {
    margin-left: 4px;
    font-size: 0.7rem;
  }
</style>
