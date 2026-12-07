<template>
  <div class="ingredients">
    <ol class="ingredients__cards">
      <li v-for="item in items" :key="item.name" class="ingredient">
        <h3 class="ingredient__headline">
          <span class="ingredient__value prism-text-headline-large">{{ item.value }}</span>
          <span class="ingredient__name prism-text-title-medium">{{ item.name }}</span>
        </h3>
        <ul class="ingredient__points prism-text-body-medium">
          <li v-for="point in item.points" :key="point">{{ point }}</li>
        </ul>
      </li>
    </ol>
    <p class="ingredients__result prism-text-body-large">{{ result }}</p>
  </div>
</template>

<script>
  /**
   * ManuscriptIngredients
   *
   * The three parts of the OncRef resource as a row of cards read left to
   * right (the molecules, the cell lines they were screened in, and the
   * molecular features the responses are compared against), then one line on
   * what the three produce together. Styled to match ManuscriptStatCards
   * (frosted fill, gradient border, gradient figure).
   *
   * Every figure is hardcoded here on purpose; nothing is read from the data
   * files.
   */
  export default {
    name: 'ManuscriptIngredients',
    data() {
      return {
        items: [
          {
            value: 396,
            name: 'therapeutic agents',
            points: [
              '131 approved, 116 clinical, 149 preclinical',
              '260 (66%) new to large-scale public datasets',
            ],
          },
          {
            value: 891,
            name: 'cancer cell lines',
            points: [
              '29 tumor lineages',
              '349 lines added, with a focus on hematopoietic and pediatric cancers',
            ],
          },
          {
            // Marked "verify" in the draft text: confirm before publication
            value: '100k+',
            name: 'feature associations per agent',
            points: [
              'Drawn from DepMap CRISPR, RNAi, expression, mutation, copy number, and fusion data',
            ],
          },
        ],
        result:
          "Each agent's response across the cell lines is correlated with these features, " +
          'revealing whether it acts through its intended target, a second target, or ' +
          'something else entirely.',
      };
    },
  };
</script>

<style scoped>
  .ingredients__cards {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* Same card as .abstract-stat in ManuscriptStatCards */
  .ingredient {
    --ingredient-gradient: linear-gradient(135deg, #0b1a5e, #1d4ed8 70%);
    position: relative;
    padding: 16px 20px 18px;
    border-radius: var(--prism-radius-lg);
    background: rgba(255, 255, 255, 0.72);
    box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
  }

  /* Gradient border on a masked pseudo-element, so the fill stays untinted */
  .ingredient::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: var(--ingredient-gradient);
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

  /* Figure and what it counts on one baseline, wrapping when the card is narrow */
  .ingredient__headline {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 8px;
    margin: 0 0 10px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(29, 78, 216, 0.18);
  }
  .ingredient__value {
    font-variant-numeric: proportional-nums;
    /* Gradient-filled figure; solid color stays as the fallback */
    color: var(--v-blue-darken-2);
    background: var(--ingredient-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .ingredient__name {
    font-weight: 500;
    color: rgb(var(--v-theme-on-surface));
  }

  .ingredient__points {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
    line-height: 1.4;
    color: rgba(var(--v-theme-on-surface), 0.75);
  }

  /* What the three produce together, centered under the row */
  .ingredients__result {
    max-width: 720px;
    margin: 20px auto 0;
    text-align: center;
    text-wrap: balance;
    color: rgb(var(--v-theme-on-surface));
  }

  /* sm and down: the cards stack */
  @media (max-width: 960px) {
    .ingredients__cards {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
