<template>
  <div class="findings-carousel">
    <div class="findings-carousel__viewport">
      <ol
        ref="track"
        class="findings-carousel__track"
        aria-label="Selected findings"
        tabindex="0"
        @scroll.passive="updateActive"
      >
        <li
          v-for="(finding, i) in findings"
          :key="finding.title"
          class="finding"
          :class="{ 'finding--active': i === active }"
          @click="goTo(i)"
        >
          <!-- <span class="finding__tag prism-text-overline">{{ finding.tag }}</span> -->
          <h3 class="finding__title prism-text-title-medium">{{ finding.title }}</h3>
          <p class="finding__body prism-text-body-medium">{{ finding.body }}</p>
        </li>
      </ol>

      <!-- Arrows float over the faded neighbours; each hides at its end -->
      <v-btn
        icon="mdi-chevron-left"
        size="small"
        elevation="2"
        aria-label="Previous finding"
        class="findings-carousel__arrow findings-carousel__arrow--prev"
        :class="{ 'findings-carousel__arrow--hidden': active === 0 }"
        :disabled="active === 0"
        @click="goTo(active - 1)"
      />
      <v-btn
        icon="mdi-chevron-right"
        size="small"
        elevation="2"
        aria-label="Next finding"
        class="findings-carousel__arrow findings-carousel__arrow--next"
        :class="{ 'findings-carousel__arrow--hidden': active === findings.length - 1 }"
        :disabled="active === findings.length - 1"
        @click="goTo(active + 1)"
      />
    </div>

    <!-- One dot per finding; the current one stretches into a pill -->
    <div class="findings-carousel__dots">
      <button
        v-for="(finding, i) in findings"
        :key="finding.title"
        type="button"
        class="findings-carousel__dot"
        :class="{ 'findings-carousel__dot--active': i === active }"
        :aria-label="`Go to finding ${i + 1}: ${finding.title}`"
        :aria-current="i === active ? 'true' : undefined"
        @click="goTo(i)"
      />
    </div>
  </div>
</template>

<script>
  import { FINDINGS } from './content.js';

  /**
   * ManuscriptFindings
   *
   * The paper's selected findings as a carousel of small cards, each readable
   * at a glance: a headline in the card's gradient and one sentence. It works
   * the same way as ManuscriptFigureCarousel: the current card is centered and
   * at full strength, its neighbours peek in on either side and fade toward
   * the edges, and clicking a neighbour, an arrow or a dot centers that card.
   * Content is FINDINGS in content.js. The cards are styled to match
   * ManuscriptStatCards (frosted fill, gradient border).
   */
  export default {
    name: 'ManuscriptFindings',
    data() {
      return {
        findings: FINDINGS,
        active: 0,
      };
    },
    methods: {
      // Scroll card i to the center of the track
      goTo(i) {
        const track = this.$refs.track;
        const slide = track.children[i];
        if (!slide) return;
        track.scrollTo({ left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2 });
      },
      // The active card is the one whose center is nearest the track's center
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
  /* Same mechanics as ManuscriptFigureCarousel, with a narrower slide so a
     neighbour shows on each side of the current card */
  .findings-carousel {
    --slide-width: 56%;
    --carousel-gap: 16px;
  }

  .findings-carousel__viewport {
    position: relative;
    border-radius: var(--prism-radius-lg);
  }
  /* Focus ring on the viewport: the track's own outline would be masked */
  .findings-carousel__viewport:has(.findings-carousel__track:focus-visible) {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 4px;
  }

  /* Side padding of half the leftover width lets the first and last cards
     sit centered too. Vertical padding leaves room for the active card's
     shadow. The mask fades the neighbours out toward the edges. */
  .findings-carousel__track {
    position: relative;
    display: flex;
    gap: var(--carousel-gap);
    margin: 0;
    padding: 12px calc((100% - var(--slide-width)) / 2) 28px;
    list-style: none;
    overflow-x: auto;
    outline: none;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    scrollbar-width: none;
    -webkit-mask-image: linear-gradient(to right, transparent, #000 14%, #000 86%, transparent);
    mask-image: linear-gradient(to right, transparent, #000 14%, #000 86%, transparent);
  }
  .findings-carousel__track::-webkit-scrollbar {
    display: none;
  }

  /* Neighbours sit back: smaller, dimmed and flat */
  .finding {
    --finding-gradient: linear-gradient(135deg, #0b1a5e, #1d4ed8 70%);
    position: relative;
    flex: 0 0 var(--slide-width);
    scroll-snap-align: center;
    padding: 20px 24px;
    border-radius: var(--prism-radius-lg);
    background: rgba(255, 255, 255, 0.72);
    opacity: 0.5;
    transform: scale(0.94);
    cursor: pointer;
    transition:
      opacity 0.35s ease,
      transform 0.35s ease,
      box-shadow 0.35s ease;
  }
  .finding:not(.finding--active):hover {
    opacity: 0.75;
  }
  /* The centered card comes forward: full size, full strength, soft shadow */
  .finding--active {
    opacity: 1;
    transform: none;
    cursor: default;
    box-shadow:
      0 1px 2px rgba(16, 24, 40, 0.04),
      0 12px 24px -8px rgba(16, 24, 40, 0.14);
  }

  /* Gradient border on a masked pseudo-element, so the fill stays untinted */
  .finding::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: var(--finding-gradient);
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

  /* Quiet topic tag above the headline */
  .finding__tag {
    display: block;
    margin-bottom: 6px;
    letter-spacing: 0.1em;
    color: rgba(var(--v-theme-on-surface), 0.55);
  }

  /* Headline in the card's blue gradient, with a hairline under it */
  .finding__title {
    margin: 0 0 10px;
    padding-bottom: 10px;
    font-weight: 500;
    line-height: 1.25;
    letter-spacing: -0.01em;
    text-wrap: balance;
    border-bottom: 1px solid rgba(29, 78, 216, 0.18);
    /* Gradient-filled text; solid color stays as the fallback */
    color: var(--v-blue-darken-2);
    background: var(--finding-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .finding__body {
    margin: 0;
    line-height: 1.45;
    color: rgba(var(--v-theme-on-surface), 0.75);
  }

  /* Round white arrows, vertically centered over the neighbours */
  .findings-carousel__arrow {
    position: absolute;
    /* Centered on the cards: the track has 16px more padding below than above */
    top: calc(50% - 8px);
    z-index: 1;
    transform: translateY(-50%);
    color: rgb(var(--v-theme-primary));
    background: rgb(var(--v-theme-surface));
    transition: opacity 0.2s ease;
  }
  .findings-carousel__arrow--prev {
    left: 8px;
  }
  .findings-carousel__arrow--next {
    right: 8px;
  }
  .findings-carousel__arrow--hidden {
    opacity: 0;
    pointer-events: none;
  }

  .findings-carousel__dots {
    display: flex;
    justify-content: center;
    gap: 8px;
  }
  .findings-carousel__dot {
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
  .findings-carousel__dot:hover {
    background: rgba(var(--v-theme-on-surface), 0.4);
  }
  .findings-carousel__dot--active,
  .findings-carousel__dot--active:hover {
    width: 24px;
    background: rgb(var(--v-theme-primary));
  }
  .findings-carousel__dot:focus-visible {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: 2px;
  }

  /* sm and below: a wider card, with less of the neighbours showing */
  @media (max-width: 959.98px) {
    .findings-carousel {
      --slide-width: 78%;
      --carousel-gap: 12px;
    }
    .findings-carousel__track {
      -webkit-mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
      mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
    }
  }

  /* xs: the card takes nearly the whole width, and the arrows (which would
     sit on top of its text) move down to either side of the dots */
  @media (max-width: 600px) {
    .findings-carousel {
      --slide-width: 88%;
      --carousel-gap: 8px;
      position: relative;
    }
    /* Arrows now position against the whole carousel, not the viewport */
    .findings-carousel__viewport {
      position: static;
    }
    .findings-carousel__track {
      padding-bottom: 16px;
      -webkit-mask-image: none;
      mask-image: none;
    }
    .findings-carousel__arrow {
      top: auto;
      bottom: 0;
      transform: none;
    }
    .findings-carousel__arrow--prev {
      left: 3%;
    }
    .findings-carousel__arrow--next {
      right: 3%;
    }
    /* Same height as the arrows, so the dots center between them */
    .findings-carousel__dots {
      align-items: center;
      min-height: 40px;
    }
    .finding {
      transform: none;
      padding: 16px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .findings-carousel__track {
      scroll-behavior: auto;
    }
    .finding,
    .findings-carousel__arrow,
    .findings-carousel__dot {
      transition: none;
    }
  }
</style>
