<template>
  <div class="agent-explorer" :class="{ 'agent-explorer--compact': compact }">
    <p v-if="error" class="text-error">{{ error }}</p>
    <p v-else-if="!loaded" class="prism-text-body-large text-medium-emphasis">Loading data…</p>

    <div v-else class="agent-explorer__card">
      <div class="agent-explorer__toolbar">
        <!-- Pick one agent to select, same as clicking its point or row -->
        <v-autocomplete
          v-model="selectedName"
          v-model:search="agentText"
          :items="agentOptions"
          label="Compound"
          clearable
          hide-details
          density="compact"
          variant="outlined"
          bg-color="white"
          class="agent-explorer__filter"
        />
        <!-- Compact layout only: the filters fold away behind this -->
        <v-btn
          v-if="compact"
          variant="tonal"
          prepend-icon="mdi-filter-variant"
          :append-icon="filtersOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'"
          :aria-expanded="filtersOpen"
          aria-controls="agent-explorer-filters"
          class="agent-explorer__filters-toggle"
          @click="filtersOpen = !filtersOpen"
        >
          Filters<template v-if="activeFilterCount"> ({{ activeFilterCount }})</template>
        </v-btn>
        <div
          v-show="!compact || filtersOpen"
          id="agent-explorer-filters"
          class="agent-explorer__filters"
        >
          <!-- One value per filter. The field shows the value alone; the menu
               adds each option's count. -->
          <v-autocomplete
            v-for="field in filterFields"
            :key="field.key"
            v-model="activeFilters[field.key]"
            v-model:search="filterText[field.key]"
            :items="filterOptions[field.key]"
            :label="field.label"
            clearable
            hide-details
            density="compact"
            variant="outlined"
            bg-color="white"
            class="agent-explorer__filter"
          >
            <template #item="{ props, item }">
              <v-list-item v-bind="props" :title="`${item.raw.value} (${item.raw.count})`" />
            </template>
          </v-autocomplete>
        </div>
      </div>

      <div class="agent-explorer__status">
        <span class="agent-explorer__count">
          Showing <strong>{{ filteredAgents.length }}</strong> of {{ agents.length }}
          {{ config.unit }}
        </span>
        <v-btn
          v-if="activeFilterCount"
          variant="text"
          size="small"
          color="primary"
          prepend-icon="mdi-filter-remove-outline"
          class="agent-explorer__clear"
          @click="clearFilters"
        >
          Clear filters
        </v-btn>
      </div>

      <agent-explorer-umap
        v-model:selected="selectedName"
        :config="config.umap"
        :agents="agents"
        :rows="filteredAgents"
        :genes="crisprGenes"
        :hovered="hoveredName"
        :height="compact ? 340 : undefined"
        class="agent-explorer__plot"
      />

      <v-data-table
        :headers="headers"
        :items="tableAgents"
        :items-per-page="5"
        :items-per-page-options="[5, 10, 25, 50, 100, { value: -1, title: 'All' }]"
        :sort-by="[{ key: config.sortBy, order: 'asc' }]"
        density="compact"
        hover
        no-data-text="No agents match the current filters."
        :row-props="rowProps"
        class="agent-explorer__table"
        @click:row="(event, { item }) => toggleSelected(item)"
        @mouseleave="hoveredName = null"
      >
        <!-- The selected agent, pinned above the rows on every page and left out
             of `tableAgents` so it is not listed twice. Click it to deselect. -->
        <template #[`body.prepend`]="{ columns }">
          <tr
            v-if="selectedAgent"
            class="v-data-table__tr agent-explorer__row agent-explorer__row--selected"
            tabindex="0"
            aria-selected="true"
            @click="toggleSelected(selectedAgent)"
            @keydown.enter.space.prevent="toggleSelected(selectedAgent)"
            @mouseenter="setHovered(selectedAgent)"
            @mouseleave="clearHovered(selectedAgent)"
            @focus="setHovered(selectedAgent)"
            @blur="clearHovered(selectedAgent)"
          >
            <td v-for="column in columns" :key="column.key" class="v-data-table__td">
              {{ formatCell(column.key, selectedAgent[column.key]) }}
            </td>
          </tr>
        </template>
        <!-- List columns read as their values joined by the config's separator -->
        <template v-for="key in listKeys" :key="key" #[`item.${key}`]="{ value }">
          {{ formatCell(key, value) }}
        </template>
      </v-data-table>
    </div>
  </div>
</template>

<script>
  import { getOncRefData } from './oncref.js';
  import { AGENT_EXPLORER, splitList } from './agentExplorer.js';
  import AgentExplorerUmap from './AgentExplorerUmap.vue';

  /**
   * The test agent explorer: loads the OncRef data, owns the filter and
   * selection state, and renders the toolbar, the UMAP (AgentExplorerUmap) and
   * the table, top to bottom. Columns, filters and the UMAP's copy come from the
   * config (see agentExplorer.js).
   *
   * Two things narrow or mark the agents:
   *   filters    remove agents from the plot and the table;
   *   selection  one agent, ringed in the plot and pinned atop the table.
   *
   * Below Vuetify's `md` breakpoint the layout is `compact`: the filters fold
   * behind a button, the plot is shorter and the table scrolls sideways.
   */
  export default {
    name: 'AgentExplorer',
    components: { AgentExplorerUmap },
    props: {
      // Table columns and filter fields; defaults to the manuscript config
      config: { type: Object, default: () => AGENT_EXPLORER },
    },
    data() {
      const { filterFields } = this.config;
      return {
        // One object per test agent: the metadata CSV row plus `umap`
        // ({ x, y, label, showLabel } from the UMAP CSV, or null without a point)
        agents: null,
        // CRISPR gene UMAP points from the UMAP CSV, kept separate for the scatter plot
        crisprGenes: null,
        error: null,
        // Compact layout only: whether the filters are unfolded
        filtersOpen: false,
        // CompoundName of the agent selected in the plot or table, or null.
        // One at a time; it is ringed in the plot and pinned atop the table.
        selectedName: null,
        // CompoundName of the agent whose table row is under the mouse (or has
        // keyboard focus), ringed in the plot; null otherwise
        hoveredName: null,
        // Selected value per filter field, or null, e.g. { Class: 'biologic', ... }
        activeFilters: Object.fromEntries(filterFields.map((f) => [f.key, null])),
        // The text in each filter's input, and in the agent picker's. Vuetify
        // keeps a picked value's title there and does not empty it when the
        // value is cleared from outside the field, which leaves the label
        // floating over an empty field; so it is set here (see clearFilters and
        // the selectedName watcher).
        filterText: Object.fromEntries(filterFields.map((f) => [f.key, ''])),
        agentText: '',
      };
    },
    computed: {
      // Below Vuetify's `md` breakpoint (960px); see the component comment
      compact() {
        return this.$vuetify.display.smAndDown;
      },
      // `key` is the CSV column name; `title` is what the header shows
      headers() {
        return this.config.headers;
      },
      filterFields() {
        return this.config.filterFields;
      },
      listKeys() {
        return Object.keys(this.config.listFields);
      },
      loaded() {
        return this.agents !== null;
      },
      activeFilterCount() {
        return Object.values(this.activeFilters).filter(Boolean).length;
      },
      filteredAgents() {
        return this.agents.filter((row) =>
          this.filterFields.every((field) => this.matchesFilter(row, field)),
        );
      },
      // The selected agent's row, or null when nothing is selected or the
      // filters have removed it
      selectedAgent() {
        if (!this.selectedName) return null;
        return this.filteredAgents.find((row) => row.CompoundName === this.selectedName) ?? null;
      },
      // Agent picker options: the filtered agents by display name. Hidden agents
      // are left out, matching the selection being cleared when filters hide it.
      agentOptions() {
        return this.filteredAgents
          .map((row) => ({ title: row.FormattedName, value: row.CompoundName }))
          .sort((a, b) => a.title.localeCompare(b.title));
      },
      // Table rows: the filtered agents minus the selected one, which the table
      // pins above them instead
      tableAgents() {
        const selected = this.selectedAgent;
        return selected
          ? this.filteredAgents.filter((row) => row !== selected)
          : this.filteredAgents;
      },
      // Dropdown options per field, with counts that reflect every *other* active
      // filter, so each option shows how many rows selecting it would leave.
      // Most common first.
      filterOptions() {
        const options = {};
        for (const field of this.filterFields) {
          const others = this.filterFields.filter((f) => f.key !== field.key);
          const rows = this.agents.filter((row) =>
            others.every((other) => this.matchesFilter(row, other)),
          );

          const counts = new Map();
          for (const row of this.agents) {
            for (const v of this.valuesOf(row, field)) counts.set(v, 0);
          }
          for (const row of rows) {
            for (const v of this.valuesOf(row, field)) counts.set(v, counts.get(v) + 1);
          }

          options[field.key] = [...counts]
            .map(([value, count]) => ({ title: value, value, count }))
            .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
        }
        return options;
      },
    },
    watch: {
      // Selected or deselected by a click on the plot or a row: keep the
      // picker's text in step (see agentText)
      selectedName() {
        this.agentText = this.selectedAgent?.FormattedName ?? '';
      },
      // Drop a selection the filters have hidden, so it does not reappear later
      selectedAgent(agent) {
        if (!agent) this.selectedName = null;
      },
    },
    async mounted() {
      await this.getData();
    },
    methods: {
      async getData() {
        try {
          const { agents, crisprGenes } = await getOncRefData();
          this.agents = agents;
          this.crisprGenes = crisprGenes;
        } catch (err) {
          this.error = 'Failed to load OncRef data.';
          console.error(err);
        }
      },
      // Click a row to select its agent, or the selected row to deselect it
      toggleSelected(row) {
        this.selectedName = row.CompoundName === this.selectedName ? null : row.CompoundName;
      },
      setHovered(row) {
        this.hoveredName = row.CompoundName;
      },
      // Only clears if this row is still the hovered one, so moving straight to
      // another row never wipes the new hover
      clearHovered(row) {
        if (this.hoveredName === row.CompoundName) this.hoveredName = null;
      },
      // Clickable, keyboard-focusable table rows that ring their point in the
      // plot on hover or focus
      rowProps({ item }) {
        return {
          class: 'agent-explorer__row',
          tabindex: 0,
          onKeydown: (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            this.toggleSelected(item);
          },
          onMouseenter: () => this.setHovered(item),
          onMouseleave: () => this.clearHovered(item),
          onFocus: () => this.setHovered(item),
          onBlur: () => this.clearHovered(item),
        };
      },
      // Table cell text: list fields read as their values, joined by the
      // config's separator
      formatCell(key, value) {
        const separator = this.config.listFields[key];
        return separator ? splitList(value).join(separator) : value;
      },
      // All values a row has for a filter field (one for plain columns, several for lists)
      valuesOf(row, field) {
        return field.list ? splitList(row[field.key]) : [row[field.key]].filter(Boolean);
      },
      matchesFilter(row, field) {
        const selected = this.activeFilters[field.key];
        if (!selected) return true;
        return this.valuesOf(row, field).includes(selected);
      },
      clearFilters() {
        for (const { key } of this.filterFields) {
          this.activeFilters[key] = null;
          this.filterText[key] = '';
        }
      },
    },
  };
</script>

<style scoped>
  .agent-explorer__card {
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    overflow: hidden;
  }

  /* ── Toolbar ──────────────────────────────────────────────────────── */
  .agent-explorer__toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    padding: 16px;
    background: rgba(0, 0, 0, 0.02);
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  .agent-explorer__filter {
    flex: 1 1 200px;
    min-width: 200px;
    max-width: 320px;
  }

  /* The filters flow in the toolbar's own row, as if the wrapper were not there */
  .agent-explorer__filters {
    display: contents;
  }

  /* As tall as the fields beside it */
  .agent-explorer__filters-toggle {
    height: 40px;
  }

  .agent-explorer__clear {
    align-self: center;
  }

  .agent-explorer__status {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 44px;
    padding: 4px 16px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  .agent-explorer__count {
    font-size: 0.8125rem;
    color: rgba(0, 0, 0, 0.6);
  }

  .agent-explorer__count strong {
    color: rgba(0, 0, 0, 0.87);
    font-weight: 600;
  }

  .agent-explorer__plot {
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  /* ── Table ────────────────────────────────────────────────────────── */
  .agent-explorer__table :deep(table) {
    table-layout: fixed;
    width: 100%;
  }

  .agent-explorer__table :deep(.v-data-table__td) {
    overflow-wrap: anywhere;
  }

  .agent-explorer__table :deep(.v-data-table__th) {
    font-size: 0.7rem !important;
    font-weight: 600 !important;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: rgba(0, 0, 0, 0.6) !important;
    background: rgba(0, 0, 0, 0.015);
    white-space: nowrap;
    height: 36px !important;
  }

  .agent-explorer__table :deep(thead tr) {
    border-bottom: 2px solid rgba(0, 0, 0, 0.12);
  }

  .agent-explorer__table :deep(.v-data-table__td) {
    font-size: 0.8125rem;
    line-height: 1.3;
    color: rgba(0, 0, 0, 0.82);
    padding-top: 4px !important;
    padding-bottom: 4px !important;
    vertical-align: middle;
    border-bottom: 1px solid rgba(0, 0, 0, 0.05) !important;
  }

  /* Less room between columns than Vuetify's 16px a side. The outer edges keep
     16px, in line with the toolbar and the plot above. */
  .agent-explorer__table :deep(.v-data-table__th),
  .agent-explorer__table :deep(.v-data-table__td) {
    padding-left: 6px !important;
    padding-right: 6px !important;
  }

  .agent-explorer__table :deep(.v-data-table__th:first-child),
  .agent-explorer__table :deep(.v-data-table__td:first-child) {
    padding-left: 16px !important;
  }

  .agent-explorer__table :deep(.v-data-table__th:last-child),
  .agent-explorer__table :deep(.v-data-table__td:last-child) {
    padding-right: 16px !important;
  }

  .agent-explorer__table :deep(tbody tr:nth-child(even) > td) {
    background: rgba(0, 0, 0, 0.012);
  }

  .agent-explorer__table :deep(tbody tr:last-child > td) {
    border-bottom: 0 !important;
  }

  /* Compact: keep the columns readable and scroll the table sideways instead,
     with the agent name pinned at the left. The pinned cells need an opaque
     background, so the row tints are layered over white. `!important` beats
     the `position: relative` Vuetify sets on hoverable cells. */
  .agent-explorer--compact .agent-explorer__table :deep(table) {
    min-width: 720px;
  }

  .agent-explorer--compact .agent-explorer__table :deep(th:first-child),
  .agent-explorer--compact .agent-explorer__table :deep(td:first-child) {
    position: sticky !important;
    left: 0;
    z-index: 1;
    background: #fff;
  }

  .agent-explorer--compact .agent-explorer__table :deep(th:first-child) {
    background: linear-gradient(rgba(0, 0, 0, 0.015), rgba(0, 0, 0, 0.015)), #fff;
  }

  .agent-explorer--compact .agent-explorer__table :deep(tbody tr:nth-child(even) > td:first-child) {
    background: linear-gradient(rgba(0, 0, 0, 0.012), rgba(0, 0, 0, 0.012)), #fff;
  }

  .agent-explorer--compact
    .agent-explorer__table
    :deep(.agent-explorer__row--selected > td:first-child) {
    background:
      linear-gradient(rgba(var(--v-theme-primary), 0.08), rgba(var(--v-theme-primary), 0.08)), #fff !important;
  }

  /* ── Row selection ───────────────────────────────────────────────── */
  .agent-explorer__table :deep(.agent-explorer__row) {
    cursor: pointer;
  }

  .agent-explorer__table :deep(.agent-explorer__row:focus-visible) {
    outline: 2px solid rgba(var(--v-theme-primary), 0.6);
    outline-offset: -2px;
  }

  .agent-explorer__table :deep(.agent-explorer__row--selected > td) {
    background: rgba(var(--v-theme-primary), 0.08) !important;
    font-weight: 600;
  }

  .agent-explorer__table :deep(.agent-explorer__row--selected > td:first-child) {
    box-shadow: inset 3px 0 0 rgb(var(--v-theme-primary));
  }

  .agent-explorer__table :deep(.v-data-table-footer) {
    border-top: 1px solid rgba(0, 0, 0, 0.08);
    font-size: 0.8125rem;
    color: rgba(0, 0, 0, 0.6);
  }
</style>
