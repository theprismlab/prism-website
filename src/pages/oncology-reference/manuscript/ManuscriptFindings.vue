<template>
  <ol class="findings">
    <li v-for="finding in findings" :key="finding.title" class="finding">
      <!-- <span class="finding__tag prism-text-overline">{{ finding.tag }}</span> -->
      <h3 class="finding__title prism-text-title-medium">{{ finding.title }}</h3>
      <p class="finding__body prism-text-body-medium">{{ finding.body }}</p>
    </li>
  </ol>
</template>

<script>
  import { FINDINGS } from './content.js';

  /**
   * ManuscriptFindings
   *
   * The paper's selected findings as a row of small cards, each readable at a
   * glance: a topic tag, a headline in the card's gradient, and one sentence.
   * Content is FINDINGS in content.js. Styled to match ManuscriptStatCards
   * (frosted fill, gradient border).
   */
  export default {
    name: 'ManuscriptFindings',
    data() {
      return { findings: FINDINGS };
    },
  };
</script>

<style scoped>
  /* As many cards per row as fit: five across at the wide container's full width */
  .findings {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .finding {
    --finding-gradient: linear-gradient(135deg, #0b1a5e, #1d4ed8 70%);
    position: relative;
    padding: 16px;
    border-radius: var(--prism-radius-lg);
    background: rgba(255, 255, 255, 0.72);
    box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
  }

  /* Gradient border on a masked pseudo-element, so the fill stays untinted */
  .finding::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: var(--finding-gradient);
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

  /* Quiet topic tag above the headline */
  .finding__tag {
    display: block;
    margin-bottom: 6px;
    letter-spacing: 0.1em;
    color: rgba(var(--v-theme-on-surface), 0.55);
  }

  /* Headline in the card's blue gradient, with a hairline under it */
  .finding__title {
    margin: 0 0 10px;
    padding-bottom: 10px;
    font-weight: 500;
    line-height: 1.25;
    letter-spacing: -0.01em;
    text-wrap: balance;
    border-bottom: 1px solid rgba(29, 78, 216, 0.18);
    /* Gradient-filled text; solid color stays as the fallback */
    color: var(--v-blue-darken-2);
    background: var(--finding-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .finding__body {
    margin: 0;
    line-height: 1.45;
    color: rgba(var(--v-theme-on-surface), 0.75);
  }
</style>
