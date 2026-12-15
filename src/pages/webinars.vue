<template>
  <page>
    <page-header narrow>
      <template #title>Webinars</template>
    </page-header>

    <page-section width="narrow">
      <div class="webinar-list">
        <resource-card
          v-for="webinar in webinars"
          :key="webinar.title"
          color="#277ffd"
          card-link
          :stripe="false"
          :href="webinar.url"
        >
          <div class="webinar-card">
            <span class="webinar-card__play">
              <v-icon size="28" color="white">mdi-play</v-icon>
            </span>
            <div class="webinar-card__text">
              <h3 class="webinar-card__title prism-text-title-medium">
                {{ webinar.title }}
              </h3>
              <p class="prism-text-body-large text-medium-emphasis">
                {{ webinar.description }}
              </p>
            </div>
          </div>
        </resource-card>
      </div>
    </page-section>
  </page>
</template>

<script>
  export default {
    name: 'Webinars',
    data() {
      return {
        webinars: [
          {
            title: 'PRISM Screen Submission Overview',
            description: 'An overview of the PRISM screen submission process.',
            url: 'https://assets.clue.io/prism/videos/PRISM_Submission+Overview_Tutorial.mp4',
          },
          {
            title: 'PRISM Submission Hub',
            description:
              'A walkthrough of the PRISM Submission Hub and how to submit to a PRISM screen.',
            url: 'https://assets.clue.io/prism/videos/PRISM_Submission+Hub_Tutorial.mp4',
          },
          {
            title: 'PRISM Sequencing Assay Updates Webinar (July 2025)',
            description: 'An overview of the updated PRISM assay using a sequencing readout.',
            url: 'https://assets.clue.io/prism/DMC-portal-resources/PRISM_MTS_Sequencing_Assay_Updates.mp4',
          },
          {
            title: 'Single Agents (DMSO + Aqueous) Screening Webinar',
            description: 'A walkthrough of MTS024 & APS002 validation compounds.',
            url: 'https://assets.clue.io/webinar/MTS024/mts024-data-webinar.mp4',
          },
          {
            title: 'Combinations (DMSO) Screening Webinar',
            description: 'A walkthrough of CPS014 validation compounds.',
            url: 'https://assets.clue.io/prism/portal/PRISM-CPS-Webinar.mp4',
          },
        ],
      };
    },
  };
</script>

<style scoped>
  .webinar-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .webinar-card {
    display: flex;
    align-items: center;
    gap: 1.25rem;
  }

  .webinar-card__play {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background-color: var(--accent-color);
    transition: transform 180ms ease;
  }

  .resource-card:hover .webinar-card__play {
    transform: scale(1.08);
  }

  /* .webinar-card__title {
    transition: color 180ms ease;
  }

  .resource-card:hover .webinar-card__title {
    color: var(--accent-color);
  } */

  .webinar-card__text {
    display: flex;
    flex-direction: column;
    gap: 0rem;
    min-width: 0;
  }
</style>
