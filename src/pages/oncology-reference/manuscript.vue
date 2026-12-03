<template>
  <page>
    <manuscript-header-hero />

    <!-- One <section> per topic. Inside it, each <app-container> sets the width
         of its content: narrow for text, default for figures that need room,
         wide for the interactive explorer. -->
    <article class="manuscript-body">
      <section id="overview">
        <app-container narrow>
          <h2 class="prism-text-headline-small my-10" style="text-align: center">
            A pan-cancer reference of cancer therapeutics from the PRISM platform — 396 clinically
            relevant agents screened across 891 barcoded cancer cell lines spanning 29 tumor
            lineages, integrated with genome-wide CRISPR knockout profiles.
          </h2>
          <!-- Summary band: what the resource contains, separate from the citation -->
          <manuscript-stat-cards />
        </app-container>
      </section>

      <section id="summary">
        <app-container narrow>
          <h2 class="prism-text-headline-medium">Summary</h2>
          <p class="prism-text-body-large">
            Transformative therapeutic approaches are emerging to address cancer complexity and
            heterogeneity, underscoring the need for systematic drug evaluation methodologies to
            accelerate the translation to improved patient outcomes. Cell line profiling is a
            powerful tool; however, mechanistic interpretation requires large-scale collections with
            extensive molecular characterization. We screened the PRISM collection of 891 deeply
            characterized barcoded cancer cell lines spanning 29 lineages with 396 clinically
            relevant agents, encompassing small molecules, protein degraders, and biologics, to
            generate an Oncology Reference (OncRef) resource. Most molecules produced effects
            consistent with modulation of their annotated targets. Beyond primary target
            characterization, we develop a new framework to quantify specificity, selectivity,
            on-target polypharmacology, and non-target effects, identifying unintended targets and
            mediators of toxicity modulating cellular response. This resource establishes a
            benchmark for oncology therapeutics, providing a scalable framework for evaluating new
            targets and modalities.
          </p>
        </app-container>
      </section>

      <section id="composition">
        <app-container narrow>
          <h3 class="prism-text-headline-small" style="text-align: center">
            OncRef composition and association with multiomic features
          </h3>

          <manuscript-figures />
        </app-container>

        <app-container wide>
          <h3 class="prism-text-headline-small" style="text-align: center">
            OncRef composition and association with multiomic features
          </h3>

          <manuscript-figure-carousel />
        </app-container>
      </section>

      <section v-if="showParallelSets" id="dataset">
        <app-container narrow>
          <section-overline gradient>About the dataset</section-overline>
          <prism-section-title gradient>A Benchmark for Oncology Therapeutics</prism-section-title>
        </app-container>
        <app-container>
          <agent-parallel-sets />
        </app-container>
      </section>

      <section v-if="showAssayWorkflow" id="technology">
        <app-container narrow>
          <section-overline gradient>The Underlying Technology</section-overline>
          <prism-section-title gradient
            >The PRISM Platform — Multiplexed Cancer Drug Screening at Scale</prism-section-title
          >
          <p class="prism-text-body-large">
            OncRef is built on PRISM (Profiling Relative Inhibition Simultaneously in Mixtures), a
            high-throughput multiplexed viability screening platform developed at the Broad
            Institute. PRISM introduces unique 24-nucleotide DNA barcodes into cancer cell lines,
            enabling hundreds of cell lines to be screened simultaneously in a single well —
            dramatically reducing cost and increasing throughput compared to traditional approaches.
          </p>
        </app-container>
        <app-container>
          <assay-workflow />
        </app-container>
      </section>

      <section v-if="showManuscriptVignettes" id="vignettes">
        <app-container narrow>
          <section-overline gradient>Data Vignettes</section-overline>
          <prism-section-title>Key findings from the paper</prism-section-title>
          <p class="prism-text-body-large">
            OncRef goes beyond cataloging drug sensitivity. By correlating each compound's cell-line
            response profile with genome-wide CRISPR dependencies, the framework identifies
            on-target engagement, unexpected polypharmacology, and shared off-target liabilities.
          </p>
        </app-container>
        <app-container>
          <manuscript-vignettes />
        </app-container>
      </section>

      <section v-if="showAtAGlance" id="at-a-glance">
        <app-container narrow>
          <section-overline gradient>Overview</section-overline>
          <prism-section-title>At-a-glance</prism-section-title>
          <p class="prism-text-body-large">[TEXT]</p>
        </app-container>
        <app-container>
          <manuscript-story-cards />
        </app-container>
      </section>

      <section id="explorer">
        <app-container narrow>
          <prism-section-title> Explore the OncRef similarity map</prism-section-title>
        </app-container>
        <app-container wide>
          <agent-explorer-side />
        </app-container>
      </section>

      <section id="nominations">
        <app-container narrow>
          <router-link
            to="/oncology-reference/nominations"
            class="nominations-cta"
            aria-label="Learn more about nominations"
          >
            <div class="nominations-cta__content">
              <h2 class="prism-text-headline-small mt-0 mb-1">Help grow the Oncology Reference</h2>
              <p class="prism-text-body-medium mb-0">
                We are excited to accept nominations to continue to grow our Oncology Reference
                library.
              </p>
            </div>
            <v-icon class="nominations-cta__arrow" icon="mdi-arrow-right" size="40" />
          </router-link>
        </app-container>
      </section>
    </article>
  </page>
</template>

<script>
  import AgentExplorerSide from './manuscript/AgentExplorerSide.vue';
  import AssayWorkflow from './manuscript/AssayWorkflow.vue';
  import ManuscriptFigures from './manuscript/ManuscriptFigures.vue';
  import ManuscriptFigureCarousel from './manuscript/ManuscriptFigureCarousel.vue';
  import ManuscriptStoryCards from './manuscript/ManuscriptStoryCards.vue';
  import ManuscriptStatCards from './manuscript/ManuscriptStatCards.vue';
  // import ManuscriptHeader from './manuscript/ManuscriptHeader.vue';
  import ManuscriptVignettes from './manuscript/ManuscriptVignettes.vue';
  import AgentParallelSets from './manuscript/AgentParallelSets.vue';

  export default {
    name: 'OncologyReferenceManuscript',
    components: {
      AgentExplorerSide,
      ManuscriptFigures,
      ManuscriptFigureCarousel,
      // ManuscriptHeader,
      AssayWorkflow,
      ManuscriptStoryCards,
      ManuscriptStatCards,
      ManuscriptVignettes,
      AgentParallelSets,
    },
    data() {
      return {
        showAtAGlance: false,
        showManuscriptVignettes: false,
        showAssayWorkflow: false,
        showParallelSets: false,
      };
    },
  };
</script>

<style scoped>
  /* The article is a column of topic sections, 40px apart; each topic is a
     column of containers, 32px apart. A container only sets the width of its
     content, so these gaps are the article's whole vertical rhythm. The
     article's padding is the space under the hero and above the footer. */
  .manuscript-body {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
    padding: 16px 0 32px;
  }
  .manuscript-body > section {
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }
  /* Whatever opens a container sits on the gap, without a top margin of its own */
  .manuscript-body .app-container > :first-child {
    margin-top: 0;
  }
  /* A centered section heading, followed by its figure in the next container */
  .manuscript-body h2,
  .manuscript-body h3 {
    margin-bottom: 0.75rem;
  }
  /* The headline and stat cards share one container; keep their spacing */
  #overview .abstract-stats {
    margin-top: 2rem;
  }

  /* One compact row: text on the left, button on the right; stacks on small screens.
     Styled like the abstract stat cards: frosted fill, gradient border, gradient heading. */
  .nominations-cta {
    --nominations-gradient: linear-gradient(135deg, #0b1a5e, #1d4ed8 70%);
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: 16px 24px;
    border-radius: var(--prism-radius-lg);
    background: rgba(255, 255, 255, 0.72);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
    /* The whole card is the link */
    color: inherit;
    text-decoration: none;
    cursor: pointer;
    transition:
      box-shadow 0.2s ease,
      transform 0.2s ease;
  }
  .nominations-cta:hover,
  .nominations-cta:focus-visible {
    box-shadow: 0 4px 12px rgba(16, 24, 40, 0.1);
    transform: translateY(-1px);
  }
  .nominations-cta:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 2px;
  }
  .nominations-cta__arrow {
    flex: 0 0 auto;
    color: rgb(var(--v-theme-primary));
    transition: transform 0.2s ease;
  }
  .nominations-cta:hover .nominations-cta__arrow {
    transform: translateX(4px);
  }
  /* Gradient border on a masked pseudo-element, matching .abstract-stat::before */
  .nominations-cta::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: var(--nominations-gradient);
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
  .nominations-cta__content {
    max-width: 640px;
  }
  .nominations-cta__content h2 {
    color: rgb(var(--v-theme-on-surface));
    background: var(--nominations-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  /* xs */
  @media (max-width: 600px) {
    .nominations-cta {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
      padding: 16px;
    }
    .nominations-cta__arrow {
      align-self: flex-end;
    }
  }
</style>
