<template>
  <ul class="abstract-stats">
    <li
      v-for="stat in stats"
      :key="stat.label"
      class="abstract-stat"
      :class="{ 'abstract-stat--has-image': stat.image }"
      :style="stat.image ? { '--abstract-stat-image': `url(${stat.image})` } : null"
    >
      <!-- <span v-if="stat.icon" class="abstract-stat__icon" aria-hidden="true">
        <v-icon :icon="stat.icon" size="22" />
      </span> -->
      <div class="abstract-stat__body">
        <div class="abstract-stat__headline">
          <span v-if="hasValue(stat)" class="abstract-stat__value prism-text-headline-large">
            {{ formatValue(stat.value) }}
          </span>
          <span class="abstract-stat__label prism-text-body-medium">{{ stat.label }}</span>
        </div>
        <p v-if="stat.detail" class="abstract-stat__detail prism-text-body-medium">
          {{ stat.detail }}
        </p>
      </div>
    </li>
  </ul>
</template>

<script>
  const imagePath = import.meta.env.BASE_URL + 'images/oncref_manuscript/';
  /**
   * AbstractStats
   *
   * Headline figures from the manuscript abstract, as a row of quiet cards
   * designed to sit on the page header's gradient. The number is the chart:
   * large proportional figures in the body sans, ink-colored, with a tinted
   * icon as the only accent.
   *
   * Props: stats — [{ value?, label, icon, detail? }]. Leave `value` out for a
   * text-only tile; the label then takes the headline slot.
   */
  export default {
    name: 'ManuscriptStatCards',
    data() {
      return {
        stats: [
          {
            value: 396,
            label: 'Clinically relevant agents',
            detail: 'Small molecules, protein degraders, and biologics',
            image: imagePath + 'stat-icon-molecule.png',
            // icon: 'mdi-flask-outline',
          },
          {
            value: 891,
            label: 'Barcoded cancer cell lines',
            detail: 'Deeply characterized PRISM collection',
            image: imagePath + 'stat-icon-cell.png',
            // icon: 'mdi-dna',
          },
          {
            value: 29,
            label: 'Tumor lineages',
            detail: 'Pan-cancer coverage in pooled screens',
            image: imagePath + 'stat-icon-lineage.png',
            // icon: 'mdi-sitemap-outline',
          },
        ],
      };
    },
    methods: {
      hasValue(stat) {
        return stat.value !== undefined && stat.value !== null && stat.value !== '';
      },
      formatValue(value) {
        return typeof value === 'number' ? value.toLocaleString('en-US') : value;
      },
    },
  };
</script>

<style scoped>
  .abstract-stats {
    display: grid;
    /* 160px lets four cards share one row inside the 780px narrow container */
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* Compact horizontal card: icon at left, figure + label on one line, detail
     beneath. Frosted so the header gradient shows through faintly. */
  .abstract-stat {
    /* Navy through violet to a silvery periwinkle, shared by the border and the figure */
    --abstract-stat-gradient: linear-gradient(135deg, #0b1a5e, #1d4ed8 70%);
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 16px;
    border-radius: var(--prism-radius-lg);
    background: rgba(255, 255, 255, 0.72);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
  }

  /* Image as a background layer pinned to the card's left edge, over the
     frosted fill and behind the text. */
  .abstract-stat--has-image {
    --abstract-stat-image-size: 140px;
    /* Negative offsets let the image bleed in from the corner. The offset is
       measured from whichever edge is named in the `background` position below. */
    --abstract-stat-image-x: -16px;
    --abstract-stat-image-y: -16px;
    padding-top: 50px;
    background:
      /* Scrim: clear at the top so the image reads, near-solid behind the text */
      linear-gradient(
        to bottom,
        rgba(255, 255, 255, 0) 0%,
        rgba(255, 255, 255, 0.55) 40%,
        rgba(255, 255, 255, 0.92) 75%,
        rgba(255, 255, 255, 0.96) 100%
      ),
      /* Top-right corner (active) */
      var(--abstract-stat-image) right var(--abstract-stat-image-x) top var(--abstract-stat-image-y) /
        var(--abstract-stat-image-size) auto no-repeat,
      /* Top-left corner (previous) — swap `right` for `left` above to restore
      var(--abstract-stat-image) left var(--abstract-stat-image-x) top var(--abstract-stat-image-y) /
        var(--abstract-stat-image-size) auto no-repeat,
      */
      rgba(255, 255, 255, 0.72);
  }

  /* Gradient border, dark blue to dark purple. Drawn on a masked pseudo-element
     so the frosted, semi-transparent card fill stays untinted. */
  .abstract-stat::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px; /* border width */
    border-radius: inherit;
    background: var(--abstract-stat-gradient);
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

  .abstract-stat__icon {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: rgba(var(--v-theme-primary), 0.1);
    color: rgb(var(--v-theme-primary));
  }

  .abstract-stat__body {
    min-width: 0;
  }

  /* Figure on its own line, label beneath */
  .abstract-stat__headline {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }

  /* Hero figure: same sans as the page, proportional (not tabular) digits */
  .abstract-stat__value {
    /* font-size: 1.75rem;
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.02em; */
    font-variant-numeric: proportional-nums;
    /* Gradient-filled figure; solid color stays as the fallback */
    color: rgb(var(--v-theme-on-surface));
    background: var(--abstract-stat-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .abstract-stat__label {
    /* font-size: 0.875rem; */
    font-weight: 600;
    line-height: 1.3;
    color: rgb(var(--v-theme-on-surface));
  }

  .abstract-stat__detail {
    margin: 2px 0 0;
    /* font-size: 0.75rem; */
    line-height: 1.4;
    font-weight: 500;
    color: rgba(var(--v-theme-on-surface), 0.6);
  }
</style>
