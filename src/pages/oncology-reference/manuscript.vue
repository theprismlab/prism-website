<template>
  <page>
    <manuscript-header-hero />

    <!-- One <section> per topic. Inside it, each <app-container> sets the width
         of its content: narrow for text, default for figures that need room,
         wide for the interactive explorer. -->
    <article class="manuscript-body">
      <section id="overview" class="mt-6">
        <app-container narrow>
          <section-overline gradient>Overview</section-overline>
          <h2 class="prism-text-headline-medium">
            A systematic reference for comparing and characterizing cancer therapeutics
          </h2>
          <p class="prism-text-body-large">
            The rapid emergence of new cancer drugs and targets has outpaced the tools needed to
            compare and characterize them. OncRef closes this gap by screening a mechanistically
            diverse library of therapeutics across a broad panel of deeply characterized cancer cell
            lines, then comparing each agent's pattern of response with the genetic and molecular
            features of those lines to reveal how it works.
          </p>
        </app-container>
        <!-- The resource's three parts: molecules, cell lines, features -->
        <app-container>
          <manuscript-ingredients />
        </app-container>
      </section>

      <!-- Full-width tinted band, so the paper's figures read as their own stop -->
      <section id="figures" class="manuscript-band">
        <app-container narrow>
          <h3 class="prism-text-headline-small">Figures from the manuscript</h3>
          <p class="prism-text-body-medium mb-4">
            Selected panels showing how the OncRef library is composed and how each agent's response
            is linked to DepMap features.
          </p>
        </app-container>
        <app-container wide>
          <manuscript-figure-carousel />
        </app-container>
      </section>

      <section id="findings">
        <app-container narrow>
          <section-overline gradient>Selected findings</section-overline>
          <h2 class="prism-text-headline-medium">
            Mechanistic insights from pan-cancer response profiles
          </h2>
          <p class="prism-text-body-large">
            OncRef goes beyond cataloging drug sensitivity, revealing on-target engagement,
            unexpected polypharmacology, and shared off-target liabilities.
          </p>
        </app-container>
        <app-container wide>
          <manuscript-findings />
        </app-container>
      </section>

      <section id="platform">
        <app-container narrow>
          <section-overline gradient>The underlying technology</section-overline>
          <h2 class="prism-text-headline-medium">
            The PRISM platform: multiplexed cancer drug screening at scale
          </h2>
          <p class="prism-text-body-large">
            OncRef is built on PRISM (Profiling Relative Inhibition Simultaneously in Mixtures), a
            high-throughput multiplexed viability screening platform developed at the Broad
            Institute. PRISM introduces a unique DNA barcode into each cancer cell line, so pools of
            approximately 25 lines can be screened together in a single well. Every agent is tested
            at eight doses in triplicate, at a fraction of the cost of conventional single-line
            assays.
          </p>
        </app-container>
      </section>

      <section id="implications">
        <app-container narrow>
          <section-overline gradient>Implications</section-overline>
          <h2 class="prism-text-headline-medium">
            A benchmark for preclinical evaluation of oncology therapeutics
          </h2>
          <p class="prism-text-body-large">
            OncRef provides a rubric rather than a catalog: it shows how closely a new agent mimics
            the loss of its intended target and how it compares with others in its class. As the
            oncology pipeline takes on more complex modalities such as degraders and biologics, it
            offers a scalable framework for translating target discovery into therapeutic
            implementation.
          </p>
        </app-container>
      </section>

      <section id="explorer">
        <app-container narrow>
          <section-overline gradient>Compound explorer</section-overline>
          <h2 class="prism-text-headline-medium">Browse the functional similarity map</h2>
          <p class="prism-text-body-large">
            Each circle is one compound, positioned by the similarity of its pan-cancer response
            profile (UMAP of viability correlations across the 891 cell lines). Open circles are
            CRISPR gene knockouts overlaid on the same coordinate system — compounds that sit near a
            gene tend to phenocopy its loss-of-function.
          </p>
        </app-container>
        <app-container wide>
          <agent-explorer />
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
  import AgentExplorer from './manuscript/AgentExplorer.vue';
  import ManuscriptDatasetBreakdown from './manuscript/ManuscriptDatasetBreakdown.vue';
  import ManuscriptIngredients from './manuscript/ManuscriptIngredients.vue';
  import ManuscriptFindings from './manuscript/ManuscriptFindings.vue';
  import ManuscriptFigures from './manuscript/ManuscriptFigures.vue';
  import ManuscriptFigureCarousel from './manuscript/ManuscriptFigureCarousel.vue';
  import ManuscriptStatCards from './manuscript/ManuscriptStatCards.vue';
  // import ManuscriptHeader from './manuscript/ManuscriptHeader.vue';

  export default {
    name: 'OncologyReferenceManuscript',
    components: {
      AgentExplorer,
      ManuscriptDatasetBreakdown,
      ManuscriptIngredients,
      ManuscriptFindings,
      ManuscriptFigures,
      ManuscriptFigureCarousel,
      // ManuscriptHeader,
      ManuscriptStatCards,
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
  /* A section on a full-bleed band: a very light grey gradient, with padding
     so its content sits clear of the band's edges */
  .manuscript-body > .manuscript-band {
    padding: 48px 0;
    background: linear-gradient(180deg, var(--v-grey-lighten-5), var(--v-grey-lighten-4));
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
