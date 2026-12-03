<template>
  <div class="manuscript-figures">
    <figure
      v-for="fig in figures"
      :key="fig.label"
      class="manuscript-figure"
      :style="{ '--figure-cols': fig.cols || 12 }"
    >
      <figcaption class="manuscript-figure__caption">
        <strong>{{ fig.label }}</strong> {{ fig.caption }}
      </figcaption>
      <div class="manuscript-figure__media">
        <v-img
          v-if="fig.src"
          eager
          :src="fig.src"
          :alt="fig.alt || fig.caption"
          :max-height="fig.maxHeight"
        />
        <div v-else class="manuscript-figure__placeholder" aria-hidden="true">
          <v-icon icon="mdi-image-outline" size="40" />
        </div>
      </div>
    </figure>
  </div>
</template>

<script>
  import { MANUSCRIPT_FIGURES } from './content.js';

  /**
   * ManuscriptFigures
   *
   * Manuscript figures on a 12-column grid. Each figure is a bordered card:
   * "<bold label> caption" in a shaded strip on top, the image beneath.
   * Figures (and their `cols` widths) come from MANUSCRIPT_FIGURES in content.js.
   */
  export default {
    name: 'ManuscriptFigures',
    data() {
      return { figures: MANUSCRIPT_FIGURES };
    },
  };
</script>

<style scoped>
  .manuscript-figures {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 32px 24px;
    margin-top: 16px;
  }

  /* Each figure spans two subgrid rows (caption, image), so captions of
     figures sharing a row are equally tall and the images line up. */
  .manuscript-figure {
    grid-column: span var(--figure-cols, 12);
    grid-row: span 2;
    display: grid;
    grid-template-rows: subgrid;
    gap: 0;
    margin: 0;
    overflow: hidden;
    border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
    border-radius: var(--prism-radius-lg);
  }

  .manuscript-figure__caption {
    padding: 10px 12px;
    font-size: 0.875rem;
    line-height: 1.5;
    color: rgba(var(--v-theme-on-surface), 0.7);
    background: rgba(var(--v-theme-on-surface), 0.025);
    border-bottom: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
  }
  .manuscript-figure__caption strong {
    color: rgb(var(--v-theme-on-surface));
  }

  .manuscript-figure__media {
    display: flex;
    align-items: center;
    padding: 12px;
  }
  .manuscript-figure__media > * {
    width: 100%;
  }
  .manuscript-figure__placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 16 / 9;
    color: rgba(var(--v-theme-on-surface), 0.3);
    background: rgba(var(--v-theme-on-surface), 0.03);
    border-radius: var(--prism-radius-md, 12px);
  }

  /* sm and below: one figure per row regardless of `cols` */
  @media (max-width: 959.98px) {
    .manuscript-figure {
      grid-column: 1 / -1;
    }
  }
</style>
