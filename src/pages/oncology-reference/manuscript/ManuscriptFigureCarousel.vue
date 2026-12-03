<template>
  <div class="figure-carousel">
    <div class="figure-carousel__viewport">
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

      <!-- Arrows float over the faded neighbours; each hides at its end -->
      <v-btn
        icon="mdi-chevron-left"
        size="small"
        elevation="2"
        aria-label="Previous figure"
        class="figure-carousel__arrow figure-carousel__arrow--prev"
        :class="{ 'figure-carousel__arrow--hidden': active === 0 }"
        :disabled="active === 0"
        @click="goTo(active - 1)"
      />
      <v-btn
        icon="mdi-chevron-right"
        size="small"
        elevation="2"
        aria-label="Next figure"
        class="figure-carousel__arrow figure-carousel__arrow--next"
        :class="{ 'figure-carousel__arrow--hidden': active === figures.length - 1 }"
        :disabled="active === figures.length - 1"
        @click="goTo(active + 1)"
      />
    </div>

    <!-- One dot per figure; the current one stretches into a pill -->
    <div class="figure-carousel__dots">
      <button
        v-for="(fig, i) in figures"
        :key="fig.label"
        type="button"
        class="figure-carousel__dot"
        :class="{ 'figure-carousel__dot--active': i === active }"
        :aria-label="`Go to ${fig.label}`"
        :aria-current="i === active ? 'true' : undefined"
        @click="goTo(i)"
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
   * figure is centered, raised and at full strength; its neighbours peek in
   * on the left and right, slightly smaller and fading out toward the edges.
   * Clicking a neighbour, an arrow or a dot centers that figure. Each slide
   * is the same card as ManuscriptFigures ("<bold label> caption" strip over
   * the image).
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

  .figure-carousel__viewport {
    position: relative;
    border-radius: var(--prism-radius-lg);
  }
  /* Focus ring on the viewport: the track's own outline would be masked */
  .figure-carousel__viewport:has(.figure-carousel__track:focus-visible) {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 4px;
  }

  /* Side padding of half the leftover width lets the first and last slides
     sit centered too. Vertical padding leaves room for the active slide's
     shadow. The mask fades the neighbours out toward the edges. */
  .figure-carousel__track {
    position: relative;
    display: flex;
    gap: var(--carousel-gap);
    padding: 12px calc((100% - var(--slide-width)) / 2) 28px;
    overflow-x: auto;
    outline: none;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    scrollbar-width: none;
    -webkit-mask-image: linear-gradient(to right, transparent, #000 14%, #000 86%, transparent);
    mask-image: linear-gradient(to right, transparent, #000 14%, #000 86%, transparent);
  }
  .figure-carousel__track::-webkit-scrollbar {
    display: none;
  }

  /* Neighbours sit back: smaller, dimmed and flat */
  .figure-carousel__slide {
    flex: 0 0 var(--slide-width);
    display: flex;
    flex-direction: column;
    margin: 0;
    overflow: hidden;
    scroll-snap-align: center;
    background: rgb(var(--v-theme-surface));
    border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
    border-radius: var(--prism-radius-lg);
    opacity: 0.5;
    transform: scale(0.94);
    cursor: pointer;
    transition:
      opacity 0.35s ease,
      transform 0.35s ease,
      box-shadow 0.35s ease;
  }
  .figure-carousel__slide:not(.figure-carousel__slide--active):hover {
    opacity: 0.75;
  }
  /* The centered slide comes forward: full size, full strength, soft shadow */
  .figure-carousel__slide--active {
    opacity: 1;
    transform: none;
    cursor: default;
    box-shadow:
      0 1px 2px rgba(16, 24, 40, 0.04),
      0 12px 24px -8px rgba(16, 24, 40, 0.14);
  }

  .figure-carousel__caption {
    padding: 12px 16px;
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
    padding: 16px;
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

  /* Round white arrows, vertically centered over the neighbours */
  .figure-carousel__arrow {
    position: absolute;
    top: 50%;
    z-index: 1;
    transform: translateY(-50%);
    color: rgb(var(--v-theme-primary));
    background: rgb(var(--v-theme-surface));
    transition: opacity 0.2s ease;
  }
  .figure-carousel__arrow--prev {
    left: 8px;
  }
  .figure-carousel__arrow--next {
    right: 8px;
  }
  .figure-carousel__arrow--hidden {
    opacity: 0;
    pointer-events: none;
  }

  .figure-carousel__dots {
    display: flex;
    justify-content: center;
    gap: 8px;
  }
  .figure-carousel__dot {
    width: 8px;
    height: 8px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: rgba(var(--v-theme-on-surface), 0.2);
    cursor: pointer;
    transition:
      width 0.3s ease,
      background-color 0.3s ease;
  }
  .figure-carousel__dot:hover {
    background: rgba(var(--v-theme-on-surface), 0.4);
  }
  .figure-carousel__dot--active,
  .figure-carousel__dot--active:hover {
    width: 24px;
    background: rgb(var(--v-theme-primary));
  }
  .figure-carousel__dot:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 2px;
  }

  /* sm and below: a wider slide, with less of the neighbours showing */
  @media (max-width: 959.98px) {
    .figure-carousel {
      --slide-width: 85%;
      --carousel-gap: 12px;
    }
    .figure-carousel__track {
      -webkit-mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
      mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
    }
  }

  /* xs: the image gets nearly the whole width. Only a sliver of each
     neighbour shows, the card padding tightens, and the arrows (which would
     sit on top of the image) move down to either side of the dots. */
  @media (max-width: 600px) {
    .figure-carousel {
      --slide-width: 94%;
      --carousel-gap: 8px;
      position: relative;
    }
    /* Arrows now position against the whole carousel, not the viewport */
    .figure-carousel__viewport {
      position: static;
    }
    .figure-carousel__track {
      padding-bottom: 16px;
    }
    .figure-carousel__arrow {
      top: auto;
      bottom: 0;
      transform: none;
    }
    .figure-carousel__arrow--prev {
      left: 3%;
    }
    .figure-carousel__arrow--next {
      right: 3%;
    }
    /* Same height as the arrows, so the dots center between them */
    .figure-carousel__dots {
      align-items: center;
      min-height: 40px;
    }
    .figure-carousel__track {
      -webkit-mask-image: none;
      mask-image: none;
    }
    .figure-carousel__slide {
      transform: none;
    }
    .figure-carousel__caption {
      padding: 10px 12px;
    }
    .figure-carousel__media {
      padding: 6px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .figure-carousel__track {
      scroll-behavior: auto;
    }
    .figure-carousel__slide,
    .figure-carousel__arrow,
    .figure-carousel__dot {
      transition: none;
    }
  }
</style>
