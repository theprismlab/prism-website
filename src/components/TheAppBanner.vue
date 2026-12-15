<template>
  <v-system-bar :height="bannerHeight" color="transparent">
    <prism-top-banner ref="bannerContent" variant="primary" @dismiss="$emit('dismiss')">
      <p class="prism-text-title-large py-2 banner-content">
        <span class="mr-3">
          PRISM is accepting DMSO-soluble single agents for our standard 5-day assay from Monday,
          January 11 - Friday, January 22, 2027.
        </span>

        <a href="/contact-us" rel="noopener noreferrer">
          Contact us to learn more<v-icon
            color="white"
            size="1rem"
            style="opacity: 0.95; margin-left: 2px"
            >mdi-arrow-right</v-icon
          >
        </a>
      </p>
    </prism-top-banner>
  </v-system-bar>
</template>

<script>
  export default {
    name: 'TheAppBanner',
    emits: ['dismiss'],
    data() {
      return {
        bannerHeight: 0,
      };
    },
    mounted() {
      // Measure the inner prism-top-banner, not v-system-bar's own box —
      // v-system-bar's height is *set by* bannerHeight, so measuring it
      // directly would just read back whatever we last assigned.
      const contentEl = this.$refs.bannerContent?.$el;
      if (!contentEl) return;
      this.bannerHeight = contentEl.getBoundingClientRect().height;
      this._resizeObserver = new ResizeObserver(() => {
        this.bannerHeight = contentEl.getBoundingClientRect().height;
      });
      this._resizeObserver.observe(contentEl);
      // On a hard page load, web fonts can still be loading when the measurement
      // above runs, locking in a too-small height (the box doesn't resize again on
      // its own, so the ResizeObserver never corrects it). Re-measure once fonts
      // are actually ready to catch that case.
      document.fonts?.ready?.then(() => {
        if (!this._unmounted) this.bannerHeight = contentEl.getBoundingClientRect().height;
      });
    },
    beforeUnmount() {
      this._unmounted = true;
      this._resizeObserver?.disconnect();
    },
  };
</script>

<style scoped>
  /*
 * v-system-bar defaults to flex/flex-end/padding/a surface background —
 * all meant for its usual icon-tray content. prism-top-banner supplies
 * its own full-bleed background per variant, so reset the shell to plain
 * width:100% and let it fill naturally.
 */
  .v-system-bar {
    padding-inline: 0 !important;
    justify-content: normal !important;
    width: 100%;
  }

  .banner-content {
    margin: 0 auto;
    max-width: 900px;
    text-align: left;
  }
  a {
    letter-spacing: 0.5px !important;
    font-size: 0.8em !important;
    color: white !important;
    opacity: 0.95;
  }
  a:hover {
    opacity: 0.8 !important;
  }
</style>
