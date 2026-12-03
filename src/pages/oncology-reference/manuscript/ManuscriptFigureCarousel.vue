<template>
  <div class="figure-carousel">
    <div
      ref="track"
      class="figure-carousel__track"
      role="region"
      aria-label="Manuscript figures"
      tabindex="0"
      @scroll.passive="updateActive"
    >
      <figure
        v-for="(fig, i) in figures"
        :key="fig.label"
        class="figure-carousel__slide"
        :class="{ 'figure-carousel__slide--active': i === active }"
        :aria-hidden="i !== active"
        @click="goTo(i)"
      >
        <figcaption class="figure-carousel__caption">
          <strong>{{ fig.label }}</strong> {{ fig.caption }}
        </figcaption>
        <div class="figure-carousel__media">
          <v-img
            v-if="fig.src"
            eager
            :src="fig.src"
            :alt="fig.alt || fig.caption"
            :max-height="fig.maxHeight"
          />
          <div v-else class="figure-carousel__placeholder" aria-hidden="true">
            <v-icon icon="mdi-image-outline" size="40" />
          </div>
        </div>
      </figure>
    </div>

    <div class="figure-carousel__controls">
      <v-btn
        icon="mdi-chevron-left"
        variant="outlined"
        size="small"
        aria-label="Previous figure"
        :disabled="active === 0"
        @click="goTo(active - 1)"
      />
      <v-btn
        icon="mdi-chevron-right"
        variant="outlined"
        size="small"
        aria-label="Next figure"
        :disabled="active === figures.length - 1"
        @click="goTo(active + 1)"
      />
    </div>
  </div>
</template>

<script>
  import { MANUSCRIPT_FIGURES } from './content.js';

  /**
   * ManuscriptFigureCarousel
   *
   * The manuscript figures in one horizontal, swipeable row. The current
   * figure is centered at full strength; its neighbours peek in on the left
   * and right, faded. Clicking a faded figure, or the prev/next buttons,
   * centers it. Each slide is the same card as ManuscriptFigures
   * ("<bold label> caption" strip over the image).
   */
  export default {
    name: 'ManuscriptFigureCarousel',
    data() {
      return {
        figures: MANUSCRIPT_FIGURES,
        active: 0,
      };
    },
    methods: {
      // Scroll slide i to the center of the track
      goTo(i) {
        const track = this.$refs.track;
        const slide = track.children[i];
        if (!slide) return;
        track.scrollTo({ left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2 });
      },
      // The active slide is the one whose center is nearest the track's center
      updateActive() {
        const track = this.$refs.track;
        const center = track.scrollLeft + track.clientWidth / 2;
        let nearest = 0;
        let nearestDistance = Infinity;
        [...track.children].forEach((slide, i) => {
          const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - center);
          if (distance < nearestDistance) {
            nearest = i;
            nearestDistance = distance;
          }
        });
        this.active = nearest;
      },
    },
  };
</script>

<style scoped>
  .figure-carousel {
    --slide-width: 70%;
    --carousel-gap: 24px;
    margin-top: 16px;
  }

  /* Side padding of half the leftover width lets the first and last slides
     sit centered too */
  .figure-carousel__track {
    position: relative;
    display: flex;
    gap: var(--carousel-gap);
    padding-inline: calc((100% - var(--slide-width)) / 2);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    scrollbar-width: none;
  }
  .figure-carousel__track::-webkit-scrollbar {
    display: none;
  }
  .figure-carousel__track:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 4px;
    border-radius: var(--prism-radius-lg);
  }

  .figure-carousel__slide {
    flex: 0 0 var(--slide-width);
    display: flex;
    flex-direction: column;
    margin: 0;
    overflow: hidden;
    scroll-snap-align: center;
    border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
    border-radius: var(--prism-radius-lg);
    /* Neighbours are faded; the centered slide is full strength */
    opacity: 0.35;
    cursor: pointer;
    transition: opacity 0.3s ease;
  }
  .figure-carousel__slide--active {
    opacity: 1;
    cursor: default;
  }

  .figure-carousel__caption {
    padding: 10px 12px;
    font-size: 0.875rem;
    line-height: 1.5;
    color: rgba(var(--v-theme-on-surface), 0.7);
    background: rgba(var(--v-theme-on-surface), 0.025);
    border-bottom: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
  }
  .figure-carousel__caption strong {
    color: rgb(var(--v-theme-on-surface));
  }

  .figure-carousel__media {
    flex: 1;
    display: flex;
    align-items: center;
    padding: 12px;
  }
  .figure-carousel__media > * {
    width: 100%;
  }
  .figure-carousel__placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 16 / 9;
    color: rgba(var(--v-theme-on-surface), 0.3);
    background: rgba(var(--v-theme-on-surface), 0.03);
    border-radius: var(--prism-radius-md, 12px);
  }

  .figure-carousel__controls {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin-top: 12px;
  }

  /* sm and below: a wider slide, with less of the neighbours showing */
  @media (max-width: 959.98px) {
    .figure-carousel {
      --slide-width: 85%;
      --carousel-gap: 12px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .figure-carousel__track {
      scroll-behavior: auto;
    }
    .figure-carousel__slide {
      transition: none;
    }
  }
</style>
