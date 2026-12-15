<template>
  <page>
    <page-section width="wide">
      <prism-page-title>Instructions — {{ screenType }}</prism-page-title>
      <screen-gate :screen-type="screenType">
        <iframe v-if="pdfUrl" :key="iframeKey" :src="pdfUrl" class="pdf-embed" />
        <!-- A type the API knows but that has no PDF yet. -->
        <v-alert v-else type="info" variant="tonal" density="compact" class="mb-4">
          Test agent instructions for {{ screenType }} aren't available yet.
        </v-alert>
      </screen-gate>
    </page-section>
  </page>
</template>

<script>
  import { loadPdfOutline, flattenOutline, PDF_PATHS } from './pdf-outline';
  import ScreenGate from '../ScreenGate.vue';

  export default {
    name: 'TestAgentInstructions',
    components: { ScreenGate },
    data() {
      return { pages: [] };
    },
    computed: {
      // Uppercased by the router, so it can be used as a key directly.
      screenType() {
        return this.$route.params.screenType;
      },
      pdfPath() {
        return PDF_PATHS.TEST_AGENT[this.screenType] ?? null;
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
