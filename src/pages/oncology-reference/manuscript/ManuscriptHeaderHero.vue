<template>
  <page-header background="multi-focal-cool" narrow class="manuscript-header">
    <template #title>{{ manuscript.title }}</template>
    <p id="manuscript-authors" class="prism-text-body-large manuscript-header__authors mb-0">
      <template v-for="(author, i) in authorsShown" :key="author.name">
        <template v-if="!isTruncated && i === authorsShown.length - 1">and </template>
        <span class="text-no-wrap"
          >{{ author.name }}<sup>{{ author.note }}</sup></span
        >
        <template v-if="i < authorsShown.length - 1">, </template>
      </template>
      <template v-if="isTruncated">, et al.</template>
    </p>

    <div class="manuscript-header__affiliations">
      <v-expand-transition>
        <ul
          v-show="expanded"
          id="manuscript-affiliations"
          class="manuscript-header__affiliation-list prism-text-body-medium"
        >
          <li v-for="aff in manuscript.affiliations" :key="aff.mark">
            <sup>{{ aff.mark }}</sup>
            <span>{{ aff.text }}</span>
          </li>
        </ul>
      </v-expand-transition>
      <button
        type="button"
        class="manuscript-header__toggle prism-text-body-medium"
        :aria-expanded="expanded"
        aria-controls="manuscript-authors manuscript-affiliations"
        @click="expanded = !expanded"
      >
        <span class="manuscript-header__toggle-label">{{
          expanded ? 'Show less' : `Show all authors & affiliations`
        }}</span>
        <v-icon :icon="expanded ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="small" />
      </button>
    </div>
    <p class="manuscript-header__citation prism-text-body-medium">
      <span v-if="manuscript.journal" class="manuscript-header__journal">{{
        manuscript.journal
      }}</span>
      <span v-if="manuscript.date">{{ manuscript.date }}</span>
      <span v-if="manuscript.doi">
        <a :href="doiUrl" target="_blank" rel="noopener">{{ manuscript.doi }}</a>
      </span>
    </p>

    <div v-if="manuscript.pdfUrl || manuscript.dataAccess" class="manuscript-header__actions">
      <v-btn
        v-if="manuscript.pdfUrl"
        :href="manuscript.pdfUrl"
        target="_blank"
        rel="noopener"
        color="primary"
        variant="flat"
        rounded
        append-icon="mdi-arrow-right"
        style="text-transform: none"
      >
        Read the paper
      </v-btn>
      <v-btn
        v-if="manuscript.dataAccess"
        :href="manuscript.dataAccess"
        target="_blank"
        rel="noopener"
        variant="outlined"
        rounded
        append-icon="mdi-database-arrow-right-outline"
        style="text-transform: none"
      >
        Access data on DepMap
      </v-btn>
    </div>
  </page-header>
</template>

<script>
  import { MANUSCRIPT } from './content.js';
  export default {
    name: 'ManuscriptHeaderHero',
    data() {
      return {
        manuscript: MANUSCRIPT,
        // Authors and affiliations are collapsed until the reader clicks "Show more"
        expanded: false,
        authorPreviewCount: 3,
      };
    },
    computed: {
      // Only the author list is cut short, and only while collapsed
      isTruncated() {
        return !this.expanded && this.manuscript.authors.length > this.authorPreviewCount;
      },
      authorsShown() {
        return this.isTruncated
          ? this.manuscript.authors.slice(0, this.authorPreviewCount)
          : this.manuscript.authors;
      },
      doiUrl() {
        return this.manuscript.doi ? `https://doi.org/${this.manuscript.doi}` : '';
      },
    },
  };
</script>

<style scoped>
  .page-header.manuscript-header {
    --hero-ink: 255, 255, 255;
    background:
      /* linear-gradient(
          100deg,
          rgba(35, 56, 176, 0.01) 0%,
          rgba(32, 28, 114, 0.3) 40%,
          rgba(32, 44, 110, 0.01) 100%
        ) */
      center / cover no-repeat,
      #0b1430 url('/images/oncref_manuscript/oncref-hero-banner.png') center 30% / cover no-repeat;
    color: rgb(var(--hero-ink));
    text-shadow:
      0 1px 2px rgba(0, 0, 0, 0.4),
      0 2px 12px rgba(0, 0, 0, 0.4);
  }
  .manuscript-header :deep(h1) {
    max-width: 22ch;
    margin-bottom: 20px !important;
    line-height: 1.1;
    letter-spacing: -0.015em;
    color: rgb(var(--hero-ink));
  }
  .manuscript-header__authors {
    color: rgba(var(--hero-ink), 0.85);
    line-height: 1.6;
  }
  .manuscript-header__authors sup,
  .manuscript-header__affiliation-list sup {
    font-size: 0.7em;
    font-weight: 700;
    line-height: 0;
    margin-left: 1px;
    color: rgba(var(--hero-ink), 0.65);
  }

  .manuscript-header__affiliations {
    margin-top: 6px;
  }
  /* Quiet text toggle: reads as a link, not a button, so it sits inside prose */
  .manuscript-header__toggle {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 400;
    color: rgba(var(--hero-ink), 0.85);
    cursor: pointer;
  }
  /* Underline the label only: the chevron is an icon-font glyph with its own
     size and baseline, so an underline running under it sits at a different
     height than the text's. */
  .manuscript-header__toggle-label {
    text-decoration: underline;
    text-decoration-color: rgba(var(--hero-ink), 0.35);
    text-underline-offset: 3px;
  }
  /* Muted at rest, full white on hover: the brand blue would sink into the
     dark banner, so hover is signalled by brightness instead. */
  .manuscript-header__toggle:hover {
    color: rgb(var(--hero-ink));
  }
  .manuscript-header__toggle:hover .manuscript-header__toggle-label,
  .manuscript-header__citation a:hover {
    color: rgb(var(--hero-ink));
    text-decoration-color: currentColor;
  }
  /* Keep a visible focus ring for keyboard users */
  .manuscript-header__toggle:focus-visible {
    outline: 2px solid rgb(var(--hero-ink));
    outline-offset: 2px;
    border-radius: 2px;
  }

  .manuscript-header__affiliation-list {
    max-width: calc(var(--prism-measure) + 150px);
    margin: 12px 0 8px;
    padding: 0;
    list-style: none;
    color: rgba(var(--hero-ink), 0.75);
  }
  .manuscript-header__affiliation-list li {
    display: flex;
    gap: 8px;
    padding: 3px 0;
  }
  .manuscript-header__affiliation-list li sup {
    flex: 0 0 1.25em;
    margin: 0;
    line-height: inherit;
    font-size: 0.75em;
    text-align: right;
  }
  .manuscript-header__affiliation-list span {
    overflow-wrap: anywhere;
  }

  /* Citation line: journal · date · DOI, muted, dot-separated */
  .manuscript-header__citation {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    margin: 20px 0 0;
    color: rgba(var(--hero-ink), 0.7);
  }
  .manuscript-header__citation > span + span::before {
    content: '·';
    margin: 0 10px;
    color: rgba(var(--hero-ink), 0.4);
  }
  .manuscript-header__journal {
    font-style: italic;
    font-weight: 600;
    color: rgba(var(--hero-ink), 0.9);
  }
  .manuscript-header__citation a {
    color: rgba(var(--hero-ink), 0.9);
    text-decoration: underline;
    text-decoration-color: rgba(var(--hero-ink), 0.35);
    text-underline-offset: 3px;
    overflow-wrap: anywhere;
  }

  .manuscript-header__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 20px;
    /* Buttons carry their own fill; the header's text shadow would muddy them */
    text-shadow: none;
  }
  /* The outlined secondary action takes the light ink so its border and
     label hold up against the dark banner. */
  .manuscript-header__actions :deep(.v-btn--variant-outlined) {
    color: rgb(var(--hero-ink));
    border-color: rgba(var(--hero-ink), 0.6);
  }

  /* xs */
  @media (max-width: 600px) {
    .page-header.manuscript-header {
      background:
        center / cover no-repeat,
        #0b1430 url('/images/oncref_manuscript/oncref-hero-banner.png') center / cover no-repeat;

      background-position: center left;
    }
    .manuscript-header :deep(h1) {
      max-width: none;
    }
    .manuscript-header__citation {
      flex-direction: column;
      gap: 2px;
    }
    .manuscript-header__citation > span + span::before {
      content: none;
    }
    .manuscript-header__actions {
      flex-direction: column;
    }
    .manuscript-header__actions .v-btn {
      width: 100%;
    }
  }
</style>
