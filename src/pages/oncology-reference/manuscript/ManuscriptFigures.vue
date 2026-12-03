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
  const figurePath = import.meta.env.BASE_URL + 'images/oncref_manuscript/';

  /**
   * ManuscriptFigures
   *
   * Manuscript figures on a 12-column grid. Each figure is a bordered card:
   * "<bold label> caption" in a shaded strip on top, the image beneath.
   *
   * Figure fields: { src, alt?, label, caption, cols?, maxHeight? }
   *   src        image URL; empty shows a placeholder
   *   cols       columns out of 12 on md+ screens (default 12 = full row)
   *   maxHeight  caps the image height (px number or CSS length string)
   */
  export default {
    name: 'ManuscriptFigures',
    data() {
      return {
        figures: [
          {
            src: figurePath + 'Figures-01a.png',
            label: 'Figure 1a.',
            caption:
              'Depiction of 265 test agents in the OncRef dataset by target pathway and modality.',
            cols: 6,
            maxHeight: 350,
          },
          {
            src: figurePath + 'Figures-01b.png',
            label: 'Figure 1b.',
            caption:
              'PRISM viability profiles across 891 cell lines are associated with orthogonal baseline feature datasets from DepMap.',
            cols: 6,
            maxHeight: 350,
          },
          {
            src: figurePath + 'Figures-01a2.png',
            label: 'Figure XX.',
            caption:
              'Depiction of 265 test agents in the OncRef dataset by class, clinical stage, and screening status.',
            maxHeight: 350,
          },
        ],
      };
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
