<template>
  <v-data-table
    :headers="headers"
    :items="rows"
    :items-per-page="-1"
    hide-default-footer
    id="submission-hub__schedule-table"
  >
    <template #item.screens="{ item }">
      <template v-for="(screen, i) in item.screens" :key="screen.screenName">
        <router-link
          v-if="screen.windowOpen"
          :to="`/submission-hub/forms/${screen.screenType}/${screen.screenName}`"
          >{{ screen.screenName
          }}<v-icon
            icon="mdi-open-in-new"
            size="x-small"
            style="margin-left: 1px; vertical-align: baseline; font-size: 0.85em"
        /></router-link>
        <span v-else>{{ screen.screenName }}</span>
        <span v-if="i < item.screens.length - 1">, </span>
      </template>
    </template>
    <template #item.screenStatus="{ item }">
      <v-chip
        :color="screenStatuses[item.screenStatus]?.color ?? 'default'"
        size="small"
        variant="flat"
      >
        {{ screenStatuses[item.screenStatus]?.label ?? item.screenStatus }}
      </v-chip>
    </template>
  </v-data-table>
</template>

<script>
  import { ASSAYS } from '@/utils/assays';
  import { SCHEDULE } from './schedule.js';
  import { useSubmissionWindowStore } from './submission-window-store.js';

  // Screen status: where a screen is in its lifecycle, in order. Label and chip colour for each.
  const SCREEN_STATUSES = {
    SCHEDULED: { label: 'Scheduled', color: 'grey' },
    WINDOW_OPEN: { label: 'Window Open', color: 'teal-accent-4' },
    IN_PROGRESS: { label: 'In Progress', color: 'yellow-darken-2' },
    DATA_DELIVERED: { label: 'Data Delivered', color: 'blue' },
  };

  export default {
    name: 'ScheduleTable',
    setup() {
      return { windowStore: useSubmissionWindowStore() };
    },
    data() {
      return {
        headers: [
          { title: 'Screen Name', key: 'screens', sortable: false },
          { title: 'Timepoint', key: 'timePoint', sortable: false },
          { title: 'Submission Window', key: 'submissionWindow', sortable: false },
          { title: 'Screen Status', key: 'screenStatus', sortable: false },
        ],
        screenStatuses: SCREEN_STATUSES,
      };
    },
    computed: {
      // Each screen's windowOpen comes from the submission window store's isWindowOpen, the
      // same rule the forms use. A row's screen status is WINDOW_OPEN while any of its screens'
      // windows is open (overriding the status in schedule.js), and only those screens link to
      // their form.
      rows() {
        return SCHEDULE.map((row) => {
          const screens = row.screens.map((screen) => ({
            ...screen,
            windowOpen: this.windowStore.isWindowOpen(screen.screenName, screen.screenType),
          }));
          return {
            ...row,
            screens,
            timePoint: [
              ...new Set(screens.map((s) => ASSAYS[s.screenType]?.timePoint).filter(Boolean)),
            ].join(', '),
            screenStatus: screens.some((s) => s.windowOpen) ? 'WINDOW_OPEN' : row.screenStatus,
          };
        });
      },
    },
    mounted() {
      this.windowStore.load(import.meta.env.VITE_API_URL);
    },
  };
</script>

<style>
  #submission-hub__schedule-table {
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 6px;
    overflow: hidden;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  }

  #submission-hub__schedule-table thead,
  #submission-hub__schedule-table .v-data-table__thead {
    background: rgba(0, 0, 0, 0.015);
  }

  #submission-hub__schedule-table thead tr {
    border-bottom: 2px solid rgba(0, 0, 0, 0.12);
  }

  #submission-hub__schedule-table thead th,
  #submission-hub__schedule-table .v-data-table__th {
    font-size: 0.75rem !important;
    font-weight: 600 !important;
    letter-spacing: 0.06em;
    color: rgba(0, 0, 0, 0.6) !important;
    height: 48px !important;
    vertical-align: middle !important;
    background: rgba(0, 0, 0, 0.015);
  }

  #submission-hub__schedule-table tbody td,
  #submission-hub__schedule-table .v-data-table__td {
    font-size: 0.875rem;
    color: rgba(0, 0, 0, 0.82);
    height: 56px !important;
    border-bottom: 1px solid rgba(0, 0, 0, 0.05) !important;
  }

  #submission-hub__schedule-table tbody td:first-child,
  #submission-hub__schedule-table .v-data-table__td:first-child {
    font-weight: 600;
    color: rgba(0, 0, 0, 0.9);
  }

  #submission-hub__schedule-table tbody tr:nth-child(even) > td,
  #submission-hub__schedule-table tbody tr:nth-child(even) > .v-data-table__td {
    background: rgba(0, 0, 0, 0.015);
  }

  #submission-hub__schedule-table tbody tr:last-child > td,
  #submission-hub__schedule-table tbody tr:last-child > .v-data-table__td {
    border-bottom: 0 !important;
  }
</style>
