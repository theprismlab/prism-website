<template>
  <page>
    <page-section width="wide">
      <prism-page-title>Instructions — {{ screenType }}</prism-page-title>
      <iframe v-if="pdfUrl" :key="iframeKey" :src="pdfUrl" class="pdf-embed" />
      <!-- A type the API knows but that has no PDF for this document yet. Only once the API
           has answered: if it failed, the router couldn't check the type, and the layout shows
           the load error instead. -->
      <v-alert
        v-else-if="windowStore.loaded"
        type="info"
        variant="tonal"
        density="compact"
        class="mb-4"
      >
        Instructions for {{ screenType }} were not found.
      </v-alert>
    </page-section>
  </page>
</template>

<script>
  import { loadPdfOutline, flattenOutline, PDF_PATHS } from './pdf-outline';
  import { useSubmissionWindowStore } from '../submission-window-store.js';

  // Which PDF each :document shows for a screen type. `null` means there isn't one yet.
  const PDF_FOR_DOCUMENT = {
    'test-agent': (screenType) => PDF_PATHS.TEST_AGENT[screenType] ?? null,
    shipping: () => PDF_PATHS.SHIPPING,
  };

  // One page for every instructions PDF: /submission-hub/instructions/:screenType/:document.
  // Shows the PDF in an iframe, scrolled to the section named by the `?dest=` query (see
  // pdf-outline.js and InstructionsSubDrawer.vue). The router has already checked the type
  // (checkScreenRoute), so there's no gate here.
  export default {
    name: 'InstructionsPdfPage',
    setup() {
      return { windowStore: useSubmissionWindowStore() };
    },
    data() {
      return { pages: [] };
    },
    computed: {
      // Uppercased and checked by the router, so it can be used as a key directly.
      screenType() {
        return this.$route.params.screenType;
      },
      pdfPath() {
        return PDF_FOR_DOCUMENT[this.$route.params.document]?.(this.screenType) ?? null;
      },
      flatPages() {
        return flattenOutline(this.pages);
      },
      currentPage() {
        const dest = this.$route.query.dest;
        return this.flatPages.find((p) => p.slug === dest) || null;
      },
      pdfUrl() {
        if (!this.pdfPath) return null;
        const encoded = this.pdfPath
          .split('/')
          .map((s) => encodeURIComponent(s))
          .join('/');
        const hash = this.currentPage ? this.currentPage.hash : '';
        return hash ? `${encoded}#${hash}` : encoded;
      },
      iframeKey() {
        return this.currentPage ? this.currentPage.key : 'default';
      },
    },
    watch: {
      pdfPath: {
        immediate: true,
        async handler(url) {
          this.pages = url ? await loadPdfOutline(url) : [];
        },
      },
    },
  };
</script>

<style scoped>
  .pdf-embed {
    width: 100%;
    height: 80vh;
    border: none;
    border-radius: 4px;
  }
</style>
