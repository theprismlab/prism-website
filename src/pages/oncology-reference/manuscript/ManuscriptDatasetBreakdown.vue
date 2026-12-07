<template>
  <div class="dataset-breakdown">
    <p v-if="error" class="text-error mb-0">{{ error }}</p>
    <p v-else-if="!columns" class="dataset-breakdown__status mb-0">Loading data…</p>
    <template v-else>
      <section v-for="column in columns" :key="column.field" class="dataset-breakdown__column">
        <h3 class="dataset-breakdown__title prism-text-overline">
          <span class="dataset-breakdown__title-text">{{ column.title }}</span>
          <span class="dataset-breakdown__distinct">{{ column.distinct }}</span>
        </h3>

        <!-- Every value's share of the agents as one stacked bar. Decorative:
             the list below carries the numbers. -->
        <div class="dataset-breakdown__bar" aria-hidden="true">
          <template v-if="column.bar">
            <span
              v-for="segment in column.segments"
              :key="segment.value"
              class="dataset-breakdown__segment"
              :style="{ flexGrow: segment.count, background: segment.color }"
            ></span>
          </template>
        </div>

        <ul class="dataset-breakdown__list">
          <li v-for="row in column.top" :key="row.value" class="dataset-breakdown__row">
            <span class="dataset-breakdown__count prism-text-title-medium">{{ row.count }}</span>
            <span class="dataset-breakdown__label prism-text-body-medium">
              <span
                v-if="column.bar"
                class="dataset-breakdown__swatch"
                :style="{ background: row.color }"
                aria-hidden="true"
              ></span
              >{{ row.label }}
            </span>
          </li>
        </ul>
        <p v-if="column.more" class="dataset-breakdown__more prism-text-body-small mb-0">
          + {{ column.more }} more
        </p>
      </section>
    </template>
  </div>
</template>

<script>
  import { getOncRefData } from './oncref.js';
  import { fieldLabel, valueLabel } from './fields.js';

  // The columns of the strip, left to right: a test agent CSV column each.
  // `bar: false` leaves out the stacked bar, for a field with too many values
  // for one to read. Remove an entry to drop its column.
  const COLUMNS = [
    { field: 'Class' },
    { field: 'Modality_summarized' },
    { field: 'TargetPathway' },
    { field: 'HighestClinicalStage_summarized' },
    { field: 'TargetOrMechanism', bar: false },
  ];
  // Values listed under each bar
  const TOP = 3;
  // The listed values' bar segments and swatches, largest first; every other
  // value shares REST, told apart by the gaps between segments
  const TOP_COLORS = ['#104281', '#2a78d6', '#86b6ef'];
  const REST = '#d5dae1';

  // A raw value as display text: the fields.js name when it has one, else the
  // raw value with a leading capital
  function label(field, value) {
    const named = valueLabel(field, value);
    if (named !== value) return named;
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  /**
   * ManuscriptDatasetBreakdown
   *
   * A condensed breakdown of the OncRef test agents: one compact column per CSV
   * field, each with the field's name and number of distinct values, a thin
   * stacked bar of every value's share, and its three largest values with
   * counts. Self-contained: loads the test agent rows itself through the
   * shared, cached getOncRefData() and leaves out the control compounds.
   */
  export default {
    name: 'ManuscriptDatasetBreakdown',
    data() {
      return {
        // Non-control test agent rows, loaded in mounted(); null until then
        agents: null,
        error: null,
      };
    },
    computed: {
      columns() {
        if (!this.agents) return null;
        return COLUMNS.map(({ field, bar = true }) => {
          const counts = new Map();
          for (const row of this.agents) {
            counts.set(row[field], (counts.get(row[field]) ?? 0) + 1);
          }
          // Largest first; ties in name order so the strip is stable
          const segments = [...counts]
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .map(([value, count], i) => ({
              value,
              count,
              label: label(field, value),
              color: TOP_COLORS[i] ?? REST,
            }));
          return {
            field,
            bar,
            title: fieldLabel(field),
            distinct: segments.length,
            segments,
            top: segments.slice(0, TOP),
            more: Math.max(segments.length - TOP, 0),
          };
        });
      },
    },
    async mounted() {
      try {
        const { agents } = await getOncRefData();
        this.agents = agents.filter((row) => row.Class !== 'control');
      } catch (err) {
        this.error = 'Failed to load test agent data.';
        console.error(err);
      }
    },
  };
</script>

<style scoped>
  /* One card; a column per field, as many per row as fit. Same card as
     .abstract-stat in ManuscriptStatCards. */
  .dataset-breakdown {
    --dataset-breakdown-gradient: linear-gradient(135deg, #0b1a5e, #1d4ed8 70%);
    position: relative;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 24px 32px;
    padding: 20px 24px;
    border-radius: var(--prism-radius-lg);
    background: rgba(255, 255, 255, 0.72);
    box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
  }

  /* Gradient border on a masked pseudo-element, so the fill stays untinted */
  .dataset-breakdown::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: var(--dataset-breakdown-gradient);
    -webkit-mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    mask-composite: exclude;
    pointer-events: none;
  }

  .dataset-breakdown__status {
    color: rgba(var(--v-theme-on-surface), 0.6);
  }

  .dataset-breakdown__column {
    min-width: 0;
  }

  /* Field name on the left in the card's gradient, distinct-value count on the right */
  .dataset-breakdown__title {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    margin: 0 0 8px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }
  .dataset-breakdown__title-text {
    /* Gradient-filled text; solid color stays as the fallback */
    color: var(--v-blue-darken-2);
    background: var(--dataset-breakdown-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .dataset-breakdown__distinct {
    font-variant-numeric: tabular-nums;
    color: rgba(var(--v-theme-on-surface), 0.5);
  }

  /* Kept (empty) in a column without a bar, so every list starts at one height */
  .dataset-breakdown__bar {
    display: flex;
    gap: 1px;
    height: 8px;
    margin-bottom: 8px;
    border-radius: 4px;
    overflow: hidden;
  }
  .dataset-breakdown__segment {
    flex: 1 1 0;
    min-width: 1px;
  }

  .dataset-breakdown__list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* Count in a fixed column so the labels line up down the list */
  .dataset-breakdown__row {
    display: grid;
    grid-template-columns: 2.25rem minmax(0, 1fr);
    align-items: baseline;
    column-gap: 10px;
    padding: 4px 0;
  }
  .dataset-breakdown__row + .dataset-breakdown__row {
    border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  }

  .dataset-breakdown__count {
    font-variant-numeric: tabular-nums;
    text-align: right;
    color: rgb(var(--v-theme-on-surface));
  }

  .dataset-breakdown__label {
    line-height: 1.3;
    color: rgb(var(--v-theme-on-surface));
    overflow-wrap: anywhere;
  }

  /* Ties a listed value to its bar segment */
  .dataset-breakdown__swatch {
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: 6px;
    border-radius: 2px;
  }

  .dataset-breakdown__more {
    margin-top: 4px;
    /* Lines up with the labels: count column plus its gap */
    padding-left: calc(2.25rem + 10px);
    color: rgba(var(--v-theme-on-surface), 0.6);
  }

  /* xs */
  @media (max-width: 600px) {
    .dataset-breakdown {
      padding: 16px;
    }
  }
</style>
