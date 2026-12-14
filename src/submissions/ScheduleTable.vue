<template>
  <v-data-table
    :headers="headers"
    :items="rows"
    :items-per-page="-1"
    hide-default-footer
    id="submission-hub__schedule-table"
  >
    <template #item.screens="{ item }">
      <template v-for="(screen, i) in item.screens" :key="screen.screen_name">
        <router-link
          v-if="screen.open"
          :to="`/submission-hub/forms/${screen.screen_type}/${screen.screen_name}`"
          >{{ screen.screen_name }}</router-link
        >
        <span v-else>{{ screen.screen_name }}</span>
        <span v-if="i < item.screens.length - 1">, </span>
      </template>
    </template>
    <template #item.status="{ item }">
      <v-chip :color="statuses[item.status]?.color ?? 'default'" size="small" variant="flat">
        {{ statuses[item.status]?.label ?? item.status }}
      </v-chip>
    </template>
  </v-data-table>
</template>

<script>
  import { ASSAYS } from '@/utils/assays';
  import { SCHEDULE } from './schedule.js';
  import { useScreenStatusStore } from './screen-status-store.js';

  export default {
    name: 'ScheduleTable',
    setup() {
      return { screenStatusStore: useScreenStatusStore() };
    },
    data() {
      return {
        headers: [
          { title: 'Screen Name', key: 'screens', sortable: false },
          { title: 'Timepoint', key: 'time_point', sortable: false },
          { title: 'Submission Window', key: 'submission_window', sortable: false },
          { title: 'Screen Status', key: 'status', sortable: false },
        ],
        // Label and chip colour for each status the table can show.
        statuses: {
          OPEN: { label: 'Window Open', color: 'teal-accent-4' },
          'IN-PROGRESS': { label: 'In Progress', color: 'yellow-darken-2' },
          SCHEDULED: { label: 'Scheduled', color: 'grey' },
          DATA_DELIVERED: { label: 'Data Delivered', color: 'blue' },
        },
      };
    },
    computed: {
      // A screen is open only when it's both its type's current screen and that type's
      // submission window is OPEN per the API: the same check form validation and the nav
      // drawers use. A row shows OPEN when any of its screens is open, overriding the
      // hardcoded status, and only open screens link to their form.
      rows() {
        const stateFor = this.screenStatusStore.screenRouteStateFor;
        return SCHEDULE.map((row) => {
          const screens = row.screens.map((screen) => ({
            ...screen,
            open: stateFor(screen.screen_name, screen.screen_type).status === 'valid',
          }));
          return {
            ...row,
            screens,
            time_point: [
              ...new Set(screens.map((s) => ASSAYS[s.screen_type]?.time_point).filter(Boolean)),
            ].join(', '),
            status: screens.some((s) => s.open) ? 'OPEN' : row.status,
          };
        });
      },
    },
    mounted() {
      this.screenStatusStore.load(import.meta.env.VITE_API_URL);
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
