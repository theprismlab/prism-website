<template>
  <div class="agent-umap">
    <div class="agent-umap__header">
      <v-checkbox
        v-model="showAgentLabels"
        label="Show agent labels"
        density="compact"
        hide-details
        class="agent-umap__toggle"
      />
      <v-checkbox
        v-model="showGenes"
        label="Show CRISPR genes"
        density="compact"
        hide-details
        class="agent-umap__toggle"
      />
      <v-btn
        v-if="zoomed"
        variant="text"
        size="small"
        color="primary"
        prepend-icon="mdi-magnify-minus-outline"
        class="agent-umap__reset"
        @click="$refs.plot.resetZoom()"
      >
        Reset zoom
      </v-btn>
    </div>
    <scatter-plot
      ref="plot"
      class="agent-umap__plot"
      :data="points"
      :layers="layers"
      :axis="axis"
      :margin="margin"
      border
      :point-key="pointKey"
      :point-label="pointLabel"
      :selected="selectedPredicate"
      :hover-target="hoveredPredicate"
      :click-layers="['agents']"
      :height="height"
      :font-size="fontSize"
      @zoom-change="zoomed = $event"
      @point-click="onPointClick"
    />
  </div>
</template>

<script>
  import { categoryColors } from '@/lib/charts/prism-charts.js';
  import ScatterPlot from '@/lib/charts/ScatterPlot.vue';
  import { fieldLabel } from './fields.js';
  import { AGENT_EXPLORER } from './agentExplorer.js';

  // The axes draw no ticks or titles (see the style block), so every margin
  // only needs to hold the plot's border
  const MARGIN = { top: 1, right: 1, bottom: 1, left: 1 };

  /**
   * The test agent UMAP: a scatter of agents (filled, coloured by target pathway)
   * with CRISPR genes overlaid as outlined circles. Owns the header (the "Show
   * agent labels" and "Show CRISPR genes" toggles and "Reset zoom"), the
   * adaptation of agents and genes into points, and the layer config for the
   * ScatterPlot wrapper. Copy and colors come from `config`, the `umap` section
   * of agentExplorer.js by default. The library draws the legends and its "Drag
   * to zoom…" hint below the plot.
   *
   * The axes carry no titles, ticks or tick labels, since UMAP coordinates mean
   * nothing by themselves; the grid stays, inside a light border on all four
   * sides. Tooltips leave the coordinates out for the same reason.
   *
   * `agents` is the full list (used to fix the colour domain so filtering never
   * recolours a pathway); `rows` is the subset to plot, typically the filtered
   * table rows. Rows without a `umap` point are counted but not drawn.
   * `genes` are `{ n, x, y, label, showLabel }` CRISPR gene points from the
   * UMAP CSV. Agents and genes flagged show_label get their LabelName drawn
   * beside the point.
   *
   * `selected` is the CompoundName of the selected agent (or null), used with
   * v-model:selected. Clicking an agent selects it, clicking empty plot space
   * clears the selection, and gene clicks are ignored. The selected agent gets
   * a ring and is always labelled.
   * `hovered` is the CompoundName of an agent hovered outside the plot (e.g.
   * its table row), or null; that point is ringed and its label bolded.
   *
   * Agents and genes are adapted into uniform `{ id, x, y, … }` points so the
   * plot's axes read the same fields for both layers.
   */
  export default {
    name: 'AgentExplorerUmap',
    components: { ScatterPlot },
    props: {
      agents: { type: Array, required: true },
      rows: { type: Array, required: true },
      genes: { type: Array, default: () => [] },
      // CompoundName of the selected agent, or null (v-model:selected)
      selected: { type: String, default: null },
      // CompoundName of an agent hovered elsewhere, e.g. its table row, or null
      hovered: { type: String, default: null },
      // Copy, color column and gene layer; see the `umap` section of agentExplorer.js
      config: { type: Object, default: () => AGENT_EXPLORER.umap },
      height: { type: Number, default: 460 },
      // 'small', 'medium' or 'large' (see chartText.js), or a number of pixels
      fontSize: { type: [String, Number], default: 'medium' },
    },
    emits: ['update:selected'],
    data() {
      return {
        // Mirrors the plot's zoom state so the "Reset zoom" button can react
        zoomed: false,
        // Whether the CRISPR gene layer is drawn (the header checkbox)
        showGenes: true,
        // Whether agents flagged show_label in the UMAP CSV draw their label
        // (the header checkbox). The selected agent is labelled either way.
        showAgentLabels: true,
        margin: MARGIN,
        pointKey: (d) => d.id,
      };
    },
    computed: {
      points() {
        return this.rows
          .filter((row) => row.umap)
          .map((row) => ({
            id: row.CompoundName,
            x: row.umap.x,
            y: row.umap.y,
            pathway: row[this.config.colorField] || '(blank)',
            label: this.showAgentLabels && row.umap.showLabel ? row.umap.label : null,
            labelName: row.umap.label,
            agent: row,
          }));
      },
      // Empty while genes are hidden, so the plot's gene layer simply drains
      genePoints() {
        if (!this.showGenes) return [];
        return this.genes.map((gene) => ({
          id: gene.n,
          x: gene.x,
          y: gene.y,
          label: gene.showLabel ? gene.label : null,
          gene: gene.n,
        }));
      },
      // Pathway colors from all agents (not just the plotted rows), so filtering
      // never recolors a pathway. The same mapping colors the pathway bar chart.
      pathwayColors() {
        return categoryColors(this.agents, this.config.colorField);
      },
      axis() {
        return {
          x: { field: 'x' },
          y: { field: 'y' },
          color: {
            field: 'pathway',
            title: fieldLabel(this.config.colorField),
            type: 'categorical',
            domain: this.pathwayColors.domain,
            range: this.pathwayColors.range,
          },
        };
      },
      // The agents layer draws `points` (the plot's `data`); the genes layer
      // carries its own records. The library's tooltip rows start with the x and
      // y values, which are dropped: the coordinates are not shown anywhere.
      layers() {
        return [
          {
            id: 'agents',
            mark: 'filled',
            tooltip: (d, rows) => [
              [fieldLabel('FormattedName'), d.agent.FormattedName],
              ...rows.slice(2),
            ],
          },
          {
            id: 'genes',
            label: this.config.genes.label,
            mark: 'outline',
            color: this.config.genes.color,
            data: this.genePoints,
            tooltip: (d, rows) => [['Gene', d.gene], ...rows.slice(2)],
          },
        ];
      },
      // LabelName from the UMAP CSV for points flagged show_label, and always
      // for the selected agent
      pointLabel() {
        const selected = this.selected;
        return (d, layer) =>
          layer === 'agents' && d.id === selected ? d.labelName || d.id : d.label;
      },
      selectedPredicate() {
        const selected = this.selected;
        return selected ? (d, layer) => layer === 'agents' && d.id === selected : null;
      },
      hoveredPredicate() {
        const hovered = this.hovered;
        return hovered ? (d, layer) => layer === 'agents' && d.id === hovered : null;
      },
    },
    methods: {
      // Only agent points are clickable (see click-layers); null is empty space
      onPointClick(point) {
        this.$emit('update:selected', point ? point.id : null);
      },
    },
  };
</script>

<style scoped>
  .agent-umap {
    padding: 8px 16px 12px;
  }

  .agent-umap__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 12px;
    min-height: 36px;
    margin-bottom: 4px;
  }

  /* The toggles sit at the left, the first in line with the plot's edge (the
     checkbox has 8px of space of its own); "Reset zoom" sits at the right */
  .agent-umap__toggle:first-child {
    margin-left: -8px;
  }

  .agent-umap__reset {
    margin-left: auto;
  }

  .agent-umap__toggle {
    flex: 0 0 auto;
  }

  .agent-umap__toggle :deep(.v-label) {
    font-size: 0.8125rem;
  }

  .agent-umap__plot {
    width: 100%;
  }

  /* No ticks or tick labels: the library has no option for it on a scatter
     plot, so its two axis groups are hidden. The grid and frame are separate
     elements and stay; the frame is the plot's border (see `border`). Axis
     titles are simply not configured. */
  .agent-umap__plot :deep(.scatter-plot__axis) {
    display: none;
  }

  /* A light border, in place of the library's darker axis lines */
  .agent-umap__plot :deep(.scatter-plot__frame) {
    stroke: rgba(0, 0, 0, 0.12);
  }
</style>
