<template>
  <v-select
    v-model:menu="menuOpen"
    :model-value="selectedScreenType"
    :items="screenTypes"
    :placeholder="selectedScreenType ? undefined : 'Select screen'"
    :loading="!windowStore.loaded && !windowStore.error"
    :no-data-text="windowStore.error ? LOAD_ERROR : 'Loading screen types…'"
    :error-messages="windowStore.error ? LOAD_ERROR : []"
    hide-details="auto"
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

  // Shown under the select, and in its empty menu, when the API failed.
  const LOAD_ERROR = 'Error: unable to load screens';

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
        LOAD_ERROR,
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
      // (the select shows LOAD_ERROR beneath it).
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
      // The URL's type has already been checked by the router (checkScreenType), so on
      // instructions routes it's simply selected. On the not-found pages there is none, and
      // `mounted` opens the menu.
      // Forms routes: the type is selected only if the URL's :screenName is the type's
      // current screen, so a stale or mistyped screen name shows nothing selected (and
      // re-picking the type redirects to the current screen). Whether that screen's window is
      // open doesn't matter here: a closed screen stays selected, because the page shows the
      // closed message. Until the store has loaded the type stays selected, so the select
      // doesn't flash "unselected".
      selectedScreenType() {
        const screenType = this.$route.params.screenType;
        if (!screenType) return null;
        if (!this.isFormsRoute || !this.windowStore.loaded) return screenType;
        const currentScreenName = this.windowStore.currentScreenFor(screenType)?.name;
        return currentScreenName === this.$route.params.screenName ? screenType : null;
      },
    },
    mounted() {
      this.windowStore.load(import.meta.env.VITE_API_URL);
      if (!this.$route.params.screenType) {
        this.$nextTick(() => {
          this.menuOpen = true;
        });
      }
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
