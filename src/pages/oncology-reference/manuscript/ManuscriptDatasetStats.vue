<template>
  <div class="dataset-stats">
    <section v-for="group in groups" :key="group.title" class="dataset-stats__group">
      <h3 class="dataset-stats__group-title prism-text-overline">{{ group.title }}</h3>
      <ul class="dataset-stats__list">
        <li v-for="stat in group.stats" :key="stat.label" class="dataset-stats__row">
          <span class="dataset-stats__value prism-text-title-large">{{ stat.value }}</span>
          <span class="dataset-stats__label prism-text-body-medium">{{ stat.label }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script>
  /**
   * ManuscriptDatasetStats
   *
   * The composition of the OncRef therapeutic library in one card: a column per
   * grouping, each a short list of counts. Styled to match ManuscriptStatCards
   * (frosted fill, gradient border, gradient figures).
   *
   * Every figure is hardcoded here on purpose; nothing is read from the data
   * files. 'N' marks a count that is still to be supplied.
   */
  export default {
    name: 'ManuscriptDatasetStats',
    data() {
      return {
        groups: [
          {
            title: 'By development stage',
            stats: [
              { value: 131, label: 'Approved drugs' },
              { value: 116, label: 'Clinical candidates' },
              { value: 149, label: 'Preclinical agents' },
            ],
          },
          {
            title: 'By modality',
            stats: [
              { value: 289, label: 'Targeted small molecules' },
              { value: 55, label: 'Biologics and antibody-drug conjugates' },
              { value: 45, label: 'Cytotoxic agents' },
              { value: 'N', label: 'PROTAC degraders' },
            ],
          },
        ],
      };
    },
  };
</script>

<style scoped>
  /* One card, a column per grouping. Same card as .abstract-stat in
     ManuscriptStatCards. */
  .dataset-stats {
    --dataset-stats-gradient: linear-gradient(135deg, #0b1a5e, #1d4ed8 70%);
    position: relative;
    display: grid;
    /* Side by side when the card is wide, stacked when it is a narrow sidebar */
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    align-content: start;
    gap: 28px 40px;
    padding: 20px 24px;
    border-radius: var(--prism-radius-lg);
    background: rgba(255, 255, 255, 0.72);
    box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
  }

  /* Gradient border on a masked pseudo-element, so the fill stays untinted */
  .dataset-stats::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: var(--dataset-stats-gradient);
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

  /* Column header: gradient label followed by a hairline that runs out to the
     column's edge, fading as it goes */
  .dataset-stats__group-title {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 6px;
    font-weight: 700;
    letter-spacing: 0.08em;
    white-space: nowrap;
    /* Gradient-filled text; solid color stays as the fallback */
    color: var(--v-blue-darken-2);
    background: var(--dataset-stats-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .dataset-stats__group-title::after {
    content: '';
    flex: 1 1 auto;
    height: 1px;
    background: linear-gradient(90deg, rgba(29, 78, 216, 0.45), rgba(29, 78, 216, 0));
  }

  .dataset-stats__list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* Count in a fixed column so the labels line up down the list */
  .dataset-stats__row {
    display: grid;
    grid-template-columns: 3.25rem minmax(0, 1fr);
    align-items: baseline;
    column-gap: 12px;
    padding: 6px 0;
  }
  .dataset-stats__row + .dataset-stats__row {
    border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  }

  .dataset-stats__value {
    font-variant-numeric: tabular-nums;
    text-align: right;
    /* Gradient-filled figure; solid color stays as the fallback */
    color: rgb(var(--v-theme-on-surface));
    background: var(--dataset-stats-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .dataset-stats__label {
    line-height: 1.3;
    color: rgb(var(--v-theme-on-surface));
  }

  /* xs */
  @media (max-width: 600px) {
    .dataset-stats {
      padding: 16px;
    }
  }
</style>
