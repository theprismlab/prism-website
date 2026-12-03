<template>
  <div class="agent-explorer" :class="{ 'agent-explorer--compact': compact }">
    <p v-if="error" class="text-error">{{ error }}</p>
    <p v-else-if="!loaded" class="prism-text-body-large text-medium-emphasis">Loading data…</p>

    <div v-else class="agent-explorer__card">
      <!-- Filters sidebar on the left, the UMAP on the right; the table below spans both -->
      <div class="agent-explorer__body">
        <aside class="agent-explorer__toolbar">
          <!-- Compact layout only: the multiselect filters fold away behind this -->
          <v-btn
            v-if="compact"
            variant="tonal"
            size="small"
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
            <!-- Multiselect filters: one chip, then a count of the rest -->
            <v-autocomplete
              v-for="field in filterFields"
              :key="field.key"
              v-model="activeFilters[field.key]"
              :items="filterOptions[field.key]"
              :label="field.label"
              multiple
              chips
              closable-chips
              clearable
              hide-details
              density="compact"
              variant="outlined"
              bg-color="white"
              class="agent-explorer__filter"
              @update:menu="(open) => open && freezeFilterOrder(field.key)"
            >
              <template #chip="{ props, item, index }">
                <v-chip v-if="index === 0" v-bind="props" :text="item.value" size="small" />
                <span v-else-if="index === 1" class="agent-explorer__more">
                  (+{{ activeFilters[field.key].length - 1 }} more)
                </span>
              </template>
            </v-autocomplete>
          </div>
          <!-- Pick one agent to select, same as clicking its point or row -->
          <v-autocomplete
            v-model="selectedName"
            :items="agentOptions"
            label="Agent"
            prepend-inner-icon="mdi-target"
            clearable
            hide-details
            density="compact"
            variant="outlined"
            bg-color="white"
            class="agent-explorer__filter"
          />
          <v-text-field
            v-model="search"
            placeholder="Search…"
            prepend-inner-icon="mdi-magnify"
            clearable
            hide-details
            density="compact"
            variant="outlined"
            bg-color="white"
            class="agent-explorer__filter"
          />

          <div class="agent-explorer__footer">
            <div class="agent-explorer__status">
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
              <span class="agent-explorer__count">
                Showing <strong>{{ filteredAgents.length }}</strong> of {{ agents.length }}
                {{ config.unit }}
              </span>
            </div>
            <!-- Toggles the UMAP's CRISPR gene layer; the plot's own checkbox is hidden -->
            <v-checkbox
              v-model="showGenes"
              label="Show genes"
              density="compact"
              hide-details
              class="agent-explorer__genes"
            />
          </div>
        </aside>

        <agent-explorer-umap
          v-model:selected="selectedName"
          :config="config.umap"
          :agents="agents"
          :rows="filteredAgents"
          :genes="crisprGenes"
          :highlighted="searchedAgents"
          :hovered="hoveredName"
          :show-genes="showGenes"
          :show-count="false"
          :height="compact ? 340 : undefined"
          :legend="compact ? 'bottom' : 'right'"
          class="agent-explorer__plot"
        />
      </div>

      <v-data-table
        :headers="headers"
        :items="tableAgents"
        :search="search"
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
        <template #[`item.GeneSymbolOfTargets`]="{ value }">
          {{ formatCell('GeneSymbolOfTargets', value) }}
        </template>
        <template #[`item.TargetOrMechanism`]="{ value }">
          {{ formatCell('TargetOrMechanism', value) }}
        </template>
      </v-data-table>
    </div>
  </div>
</template>

<script>
  import { getOncRefData } from './oncref.js';
  import { AGENT_EXPLORER } from './agentExplorer.js';
  import AgentExplorerUmap from './AgentExplorerUmap.vue';

  /**
   * The test agent explorer with the filters in a left sidebar: a copy of
   * AgentExplorer.vue that lays the filter toolbar beside the UMAP
   * (AgentExplorerUmap) instead of above it. Loads the OncRef data, owns the
   * filter and search state, and renders the sidebar, the UMAP and the table.
   * Columns, filters and the UMAP's copy come from the config (see agentExplorer.js).
   */
  export default {
    name: 'AgentExplorerSide',
    components: { AgentExplorerUmap },
    props: {
      // Table columns and filter fields; defaults to the manuscript config
      config: { type: Object, default: () => AGENT_EXPLORER },
    },
    data() {
      const { filterFields, headers } = this.config;
      return {
        // One object per test agent: the metadata CSV row plus `umap`
        // ({ x, y, label, showLabel } from the UMAP CSV, or null without a point)
        agents: null,
        // CRISPR gene UMAP points from the UMAP CSV, kept separate for the scatter plot
        crisprGenes: null,
        error: null,
        search: '',
        // Whether the UMAP draws its CRISPR gene layer (the sidebar checkbox)
        showGenes: true,
        // Compact layout only: whether the multiselect filters are unfolded
        filtersOpen: false,
        // CompoundName of the agent selected in the plot or table, or null.
        // One at a time; it is ringed in the plot and pinned atop the table.
        selectedName: null,
        // CompoundName of the agent whose table row is under the mouse (or has
        // keyboard focus), ringed in the plot; null otherwise
        hoveredName: null,
        filterFields,
        // Selected values per filter field, e.g. { Class: ['biologic'], ... }
        activeFilters: Object.fromEntries(filterFields.map((f) => [f.key, []])),
        // Per filter field, the values selected when its menu last opened. They
        // sort first in the options, frozen while the menu is open so options
        // don't jump under the cursor as they are ticked.
        filterOrderValues: Object.fromEntries(filterFields.map((f) => [f.key, []])),
        // `key` is the CSV column name; `title` is what the header shows
        headers,
      };
    },
    computed: {
      // Below Vuetify's `md` breakpoint (960px): the sidebar stacks above the
      // plot with its filters folded away, the legends drop below a shorter
      // plot, and the table scrolls sideways
      compact() {
        return this.$vuetify.display.smAndDown;
      },
      loaded() {
        return this.agents !== null;
      },
      activeFilterCount() {
        return Object.values(this.activeFilters).filter((v) => v.length).length;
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
      // Agent picker options: the filtered agents by display name, the selected
      // one first. Hidden agents are left out, matching the selection being
      // cleared when filters hide it.
      agentOptions() {
        const selected = this.selectedName;
        return this.filteredAgents
          .map((row) => ({ title: row.FormattedName, value: row.CompoundName }))
          .sort(
            (a, b) =>
              (b.value === selected) - (a.value === selected) || a.title.localeCompare(b.title),
          );
      },
      // Table rows: the filtered agents minus the selected one, which the table
      // pins above them instead
      tableAgents() {
        const selected = this.selectedAgent;
        return selected
          ? this.filteredAgents.filter((row) => row !== selected)
          : this.filteredAgents;
      },
      // Filtered agents matching the search box across the table columns, the
      // same case-insensitive substring match v-data-table applies. Null when
      // the search is empty, so the plot shows no highlight.
      searchedAgents() {
        const query = (this.search || '').trim().toLowerCase();
        if (!query) return null;
        const keys = this.headers.map((h) => h.key);
        return this.filteredAgents.filter((row) =>
          keys.some((key) =>
            String(row[key] ?? '')
              .toLowerCase()
              .includes(query),
          ),
        );
      },
      // Dropdown options per field, with counts that reflect every *other* active
      // filter, so each option shows how many rows selecting it would leave.
      // Values selected when the menu opened come first, then by count.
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

          const first = new Set(this.filterOrderValues[field.key]);
          options[field.key] = [...counts]
            .map(([value, count]) => ({ title: `${value} (${count})`, value }))
            .sort(
              (a, b) =>
                first.has(b.value) - first.has(a.value) ||
                counts.get(b.value) - counts.get(a.value) ||
                a.value.localeCompare(b.value),
            );
        }
        return options;
      },
    },
    watch: {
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
      // Table cell text: list fields read as comma/semicolon-separated values
      formatCell(key, value) {
        if (key === 'GeneSymbolOfTargets') return this.splitList(value).join(', ');
        if (key === 'TargetOrMechanism') return this.splitList(value).join('; ');
        return value;
      },
      splitList(value) {
        return (value || '')
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean);
      },
      // All values a row has for a filter field (one for plain columns, several for lists)
      valuesOf(row, field) {
        return field.list ? this.splitList(row[field.key]) : [row[field.key]].filter(Boolean);
      },
      matchesFilter(row, field) {
        const selected = this.activeFilters[field.key];
        if (!selected.length) return true;
        return this.valuesOf(row, field).some((v) => selected.includes(v));
      },
      // Snapshot a field's selection as its menu opens; see filterOrderValues
      freezeFilterOrder(key) {
        this.filterOrderValues[key] = [...this.activeFilters[key]];
      },
      clearFilters() {
        for (const field of this.filterFields) this.activeFilters[field.key] = [];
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

  /* ── Sidebar + plot ───────────────────────────────────────────────── */
  .agent-explorer__body {
    display: flex;
    align-items: stretch;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  /* Filters stacked in a fixed-width column to the left of the plot */
  .agent-explorer__toolbar {
    display: flex;
    flex: 0 0 260px;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
    background: rgba(0, 0, 0, 0.02);
    border-right: 1px solid rgba(0, 0, 0, 0.08);
  }

  /* The multiselect filters, spaced like the rest of the toolbar */
  .agent-explorer__filters {
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
    gap: 12px;
  }

  .agent-explorer__filter {
    flex: 0 0 auto;
    width: 100%;
  }

  .agent-explorer__clear {
    align-self: flex-start;
    margin-left: -8px;
  }

  /* Compact: stack the sidebar above the plot */
  .agent-explorer--compact .agent-explorer__body {
    flex-direction: column;
  }

  .agent-explorer--compact .agent-explorer__toolbar {
    flex-basis: auto;
    border-right: 0;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  .agent-explorer__filters-toggle {
    align-self: flex-start;
  }

  /* "(+N more)" after a filter's first chip */
  .agent-explorer__more {
    margin-left: 4px;
    font-size: 0.8125rem;
    color: rgba(0, 0, 0, 0.6);
    white-space: nowrap;
  }

  /* Count and "Clear filters" at the foot of the sidebar, above the gene toggle */
  .agent-explorer__footer {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: auto;
  }

  .agent-explorer__status {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding-top: 8px;
    /* border-top: 1px solid rgba(0, 0, 0, 0.08); */
  }

  /* Compact: the count and the gene toggle share one row */
  .agent-explorer--compact .agent-explorer__footer {
    flex-flow: row wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 12px;
  }

  .agent-explorer--compact .agent-explorer__status {
    flex-flow: row wrap;
    align-items: center;
    gap: 4px 8px;
    padding-top: 0;
  }

  .agent-explorer__genes {
    flex: 0 0 auto;
    margin-left: -8px;
  }

  .agent-explorer__genes :deep(.v-label) {
    font-size: 0.8125rem;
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
    flex: 1 1 auto;
    min-width: 0;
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
