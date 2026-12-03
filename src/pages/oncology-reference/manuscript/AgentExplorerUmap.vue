<template>
  <div class="agent-umap">
    <div class="agent-umap__header">
      <span class="agent-umap__title">{{ title ?? config.title }}</span>
      <!-- Hosts the plot's "Drag to zoom…" hint element; see placeLegends -->
      <span ref="hintSlot" class="agent-umap__hint" />
      <span v-if="showCount" class="agent-umap__count">
        <strong>{{ points.length }}</strong> plotted
        <template v-if="unplottedCount"> · {{ unplottedCount }} without coordinates</template>
        <template v-if="highlighted">
          · <strong>{{ highlightedPointCount }}</strong> match search</template
        >
      </span>
      <!-- Only when the parent does not control the gene layer (see showGenes) -->
      <v-checkbox
        v-if="showGenes === null"
        v-model="ownShowGenes"
        label="Show genes"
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
        @click="$refs.plot.resetZoom()"
      >
        Reset zoom
      </v-btn>
    </div>
    <div class="agent-umap__body">
      <scatter-plot
        ref="plot"
        class="agent-umap__plot"
        :data="points"
        :layers="layers"
        :axis="axis"
        :point-key="pointKey"
        :highlight="highlightPredicate"
        :point-label="pointLabel"
        :selected="selectedPredicate"
        :hover-target="hoveredPredicate"
        :click-layers="['agents']"
        :height="height"
        :font-size="fontSize"
        @zoom-change="zoomed = $event"
        @point-click="onPointClick"
      />
      <!-- Hosts the plot's legend elements when `legend` is 'right'; see placeLegends -->
      <aside v-if="legend === 'right'" ref="legendPanel" class="agent-umap__legend-panel" />
    </div>
  </div>
</template>

<script>
  import { categoryColors } from '@/lib/charts/prism-charts.js';
  import ScatterPlot from '@/lib/charts/ScatterPlot.vue';
  import { fieldLabel } from './fields.js';
  import { AGENT_EXPLORER } from './agentExplorer.js';

  function splitList(value) {
    return (value || '')
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  /**
   * The test agent UMAP: a scatter of agents (filled, coloured by target pathway)
   * with CRISPR genes overlaid as outlined circles. Owns the header, the
   * adaptation of agents and genes into points, and the layer and highlight
   * config for the ScatterPlot wrapper. Copy and colors come from `config`, the
   * `umap` section of agentExplorer.js by default.
   *
   * `agents` is the full list (used to fix the colour domain so filtering never
   * recolours a pathway); `rows` is the subset to plot, typically the filtered
   * table rows. Rows without a `umap` point are counted but not drawn.
   * `genes` are `{ n, x, y, label, showLabel }` CRISPR gene points from the
   * UMAP CSV. Agents and genes flagged show_label get their LabelName drawn
   * beside the point.
   * `highlighted`, when not null, is the subset of rows to emphasise (e.g. search
   * hits); every other agent is drawn grey, as is every gene that none of the
   * highlighted agents target.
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
   *
   * `showGenes` controls the CRISPR gene layer from outside, e.g. from a
   * checkbox in a parent's toolbar; the header's own "Show genes" checkbox is
   * drawn only while it is left null.
   *
   * `legend` places the plot's legends below the plot ('bottom', the library
   * default) or in a side panel to its right ('right'). The library draws its
   * legends and its "Drag to zoom…" hint into fixed elements it keeps references
   * to, so after mount the hint is moved into the header beside the title, and
   * for 'right' the legends into the panel (see placeLegends); the library keeps
   * redrawing into them wherever they live, and is itself untouched.
   */
  export default {
    name: 'AgentExplorerUmap',
    components: { ScatterPlot },
    props: {
      agents: { type: Array, required: true },
      rows: { type: Array, required: true },
      genes: { type: Array, default: () => [] },
      highlighted: { type: Array, default: null },
      // CompoundName of the selected agent, or null (v-model:selected)
      selected: { type: String, default: null },
      // CompoundName of an agent hovered elsewhere, e.g. its table row, or null
      hovered: { type: String, default: null },
      // Copy, color column and gene layer; see the `umap` section of agentExplorer.js
      config: { type: Object, default: () => AGENT_EXPLORER.umap },
      // Overrides the config's title
      title: { type: String, default: null },
      height: { type: Number, default: 460 },
      // 'small', 'medium' or 'large' (see chartText.js), or a number of pixels
      fontSize: { type: [String, Number], default: 'medium' },
      // The header's "N plotted" count; off when the parent shows its own count
      showCount: { type: Boolean, default: true },
      // Whether the gene layer is drawn, when a parent controls it; null leaves
      // it to the header's own checkbox
      showGenes: { type: Boolean, default: null },
      // Where the legends sit: 'bottom' (below the plot) or 'right' (a column beside it)
      legend: {
        type: String,
        default: 'bottom',
        validator: (v) => ['bottom', 'right'].includes(v),
      },
    },
    emits: ['update:selected'],
    data() {
      return {
        // Mirrors the plot's zoom state so the "Reset zoom" button can react
        zoomed: false,
        // The header checkbox's state, used while `showGenes` is null
        ownShowGenes: true,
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
            label: row.umap.showLabel ? row.umap.label : null,
            labelName: row.umap.label,
            agent: row,
          }));
      },
      genesVisible() {
        return this.showGenes ?? this.ownShowGenes;
      },
      // Empty while genes are hidden, so the plot's gene layer simply drains
      genePoints() {
        if (!this.genesVisible) return [];
        return this.genes.map((gene) => ({
          id: gene.n,
          x: gene.x,
          y: gene.y,
          label: gene.showLabel ? gene.label : null,
          gene: gene.n,
        }));
      },
      unplottedCount() {
        return this.rows.length - this.points.length;
      },
      // Pathway colors from all agents (not just the plotted rows), so filtering
      // never recolors a pathway. The same mapping colors the pathway bar chart.
      pathwayColors() {
        return categoryColors(this.agents, this.config.colorField);
      },
      axis() {
        return {
          x: { field: 'x', title: this.config.axisTitles.x },
          y: { field: 'y', title: this.config.axisTitles.y },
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
      // carries its own records
      layers() {
        return [
          {
            id: 'agents',
            mark: 'filled',
            tooltip: (d, rows) => [[fieldLabel('FormattedName'), d.agent.FormattedName], ...rows],
          },
          {
            id: 'genes',
            label: this.config.genes.label,
            mark: 'outline',
            color: this.config.genes.color,
            data: this.genePoints,
            tooltip: (d, rows) => [['Gene', d.gene], ...rows],
          },
        ];
      },
      // Ids to keep coloured per layer, or null when nothing is highlighted.
      // Genes stay coloured when a highlighted agent targets them.
      highlightedKeys() {
        if (!this.highlighted) return null;
        const agents = new Set();
        const genes = new Set();
        for (const row of this.highlighted) {
          agents.add(row.CompoundName);
          for (const gene of splitList(row.GeneSymbolOfTargets)) genes.add(gene);
        }
        return { agents, genes };
      },
      highlightPredicate() {
        const keys = this.highlightedKeys;
        return keys ? (d, layer) => keys[layer].has(d.id) : null;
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
      highlightedPointCount() {
        const keys = this.highlightedKeys;
        return keys ? this.points.filter((p) => keys.agents.has(p.id)).length : 0;
      },
    },
    watch: {
      // To 'right', wait for the panel to render; to 'bottom', move the legends
      // out before the panel is removed with them (this runs pre-render)
      legend(value) {
        if (value === 'right') this.$nextTick(this.placeLegends);
        else this.placeLegends();
      },
    },
    mounted() {
      this.placeLegends();
    },
    methods: {
      // Only agent points are clickable (see click-layers); null is empty space
      onPointClick(point) {
        this.$emit('update:selected', point ? point.id : null);
      },
      // Move the plot's legend elements into the side panel, or back into the
      // plot footer ahead of the zoom hint. The library redraws into the same
      // elements on every update (swapping their class between
      // `scatter-plot__legend` and `chart-legend` as it does), so they are
      // picked out as the footer's children other than the hint, and can live
      // in either place.
      placeLegends() {
        const footer = this.$refs.plot?.$el.querySelector('.scatter-plot__footer');
        if (!footer) return;
        // The hint always moves up to the header, so the footer is empty (and
        // hidden) when the legends are in the panel
        const hint = this.$el.querySelector('.scatter-plot__hint');
        if (hint) this.$refs.hintSlot.appendChild(hint);
        const panel = this.$refs.legendPanel;
        if (this.legend === 'right' && panel) {
          for (const el of [...footer.children]) panel.appendChild(el);
          return;
        }
        for (const el of [...(panel?.children ?? [])]) footer.appendChild(el);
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

  .agent-umap__toggle {
    flex: 0 0 auto;
  }

  .agent-umap__toggle :deep(.v-label) {
    font-size: 0.8125rem;
  }

  .agent-umap__title {
    font-size: 0.875rem;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.82);
  }

  /* The library's zoom hint, moved here from the plot footer (see placeLegends).
     It pushes the count and controls to the right. */
  .agent-umap__hint {
    margin-right: auto;
  }

  .agent-umap__hint:empty {
    display: none;
  }

  .agent-umap__hint :deep(.scatter-plot__hint) {
    margin-left: 0;
    font-size: 0.8125rem;
    color: rgba(0, 0, 0, 0.45);
  }

  /* The count sits at the right, ahead of any controls */
  .agent-umap__count {
    font-size: 0.8125rem;
    color: rgba(0, 0, 0, 0.6);
    text-align: right;
  }

  /* Nothing left in the footer once the hint (and legends) have moved out */
  .agent-umap__plot :deep(.scatter-plot__footer:empty) {
    display: none;
  }

  .agent-umap__count strong {
    color: rgba(0, 0, 0, 0.87);
    font-weight: 600;
  }

  .agent-umap__plot {
    width: 100%;
  }

  /* ── Plot + legend panel ───────────────────────────────────────────── */
  .agent-umap__body {
    display: flex;
    align-items: flex-start;
    gap: 16px;
  }

  /* The plot fills what the panel leaves; min-width lets it shrink below its
     content so the library's resize observer sizes the SVG to fit */
  .agent-umap .agent-umap__plot {
    flex: 1 1 auto;
    min-width: 0;
  }

  /* A card beside the plot holding the legends the library drew (see placeLegends) */
  .agent-umap__legend-panel {
    display: flex;
    flex: 0 0 220px;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
    padding: 12px 14px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 6px;
    background: rgba(0, 0, 0, 0.02);
    font-size: 0.8125rem;
  }

  /* Each legend (colour, layer, size) stacks its title above a column of items.
     Categorical legends are `.chart-legend`; a sequential ramp or the size
     legend keep `.scatter-plot__legend`. */
  .agent-umap__legend-panel :deep(.chart-legend__title),
  .agent-umap__legend-panel :deep(.scatter-plot__legend-title) {
    margin: 0 0 6px;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: rgba(0, 0, 0, 0.6);
  }

  .agent-umap__legend-panel :deep(.chart-legend__items) {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .agent-umap__legend-panel :deep(.chart-legend__item) {
    white-space: normal;
    line-height: 1.25;
  }

  .agent-umap__legend-panel :deep(.scatter-plot__legend) {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
</style>
