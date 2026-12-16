import { createRouter, createWebHistory } from 'vue-router';
import { setupLayouts } from 'virtual:generated-layouts';
import { useSubmissionWindowStore } from '@/submissions/submission-window-store.js';

const submissionsLayout = 'submissions';

// Guard for routes with a :screenType (instructions and forms). Redirects to the canonical
// casing, then to the section's `not-found` page if the API doesn't know the type or, on the
// form, if :screenName isn't the type's current screen. Pages behind it can trust both params.
// If the API fails we can't check, so the page is shown anyway.
async function checkScreenRoute(to) {
  const canonical = upperCaseScreenParams(to);
  if (canonical !== true) return canonical;
  const { screenType, screenName } = to.params;
  const windowStore = useSubmissionWindowStore();
  await windowStore.load(import.meta.env.VITE_API_URL);
  if (!windowStore.loaded) return true;
  const typeOk = windowStore.knowsType(screenType);
  const nameOk = !screenName || windowStore.currentScreenFor(screenType)?.name === screenName;
  if (typeOk && nameOk) return true;
  const section = to.path.split('/')[2]; // 'instructions' or 'forms'
  return {
    path: `/submission-hub/${section}/not-found`,
    query: screenName ? { screenType, screenName } : { screenType },
    replace: true,
  };
}

// Screen types and names are upper case ('MTS', 'MTS035'). Redirect any other casing to the
// canonical URL so pages can use the params as-is, without normalizing them.
function upperCaseScreenParams(to) {
  const segments = to.path.split('/');
  let changed = false;
  for (const key of ['screenType', 'screenName']) {
    const value = to.params[key];
    if (typeof value !== 'string' || value === value.toUpperCase()) continue;
    // Search after '/submission-hub/<section>/' so a type that happens to be spelled like a
    // section name can't match the wrong segment.
    const index = segments.indexOf(value, 3);
    if (index === -1) continue;
    segments[index] = value.toUpperCase();
    changed = true;
  }
  if (!changed) return true;
  return { path: segments.join('/'), query: to.query, hash: to.hash, replace: true };
}

const routes = [
  // ─── Default layout ───────────────────────────────────────────────────────
  { path: '/', component: () => import('@/pages/index.vue') },

  {
    path: '/about-us/about-prism',
    component: () => import('@/pages/about-us/about-prism.vue'),
  },
  {
    path: '/about-us/team',
    component: () => import('@/pages/about-us/team.vue'),
  },

  {
    path: '/consortium-screens/assays',
    component: () => import('@/pages/consortium-screens/assays.vue'),
    meta: {
      //   breadcrumbs: () => [{ title: 'Consortium Screens' }, { title: 'Assays' }],
    },
  },
  {
    path: '/consortium-screens/cell-line-collection',
    component: () => import('@/pages/consortium-screens/cell-line-collection.vue'),
    meta: {
      //breadcrumbs: () => [{ title: 'Consortium Screens' }, { title: 'Cell Line Collection' }],
    },
  },
  {
    path: '/consortium-screens/collaborating',
    component: () => import('@/pages/consortium-screens/collaborating.vue'),
    meta: {
      //breadcrumbs: () => [{ title: 'Consortium Screens' }, { title: 'Collaborating' }],
    },
  },
  {
    path: '/consortium-screens/data-analysis',
    component: () => import('@/pages/consortium-screens/data-analysis.vue'),
    meta: {
      // breadcrumbs: () => [{ title: 'Consortium Screens' }, { title: 'Data Analysis' }],
    },
  },
  {
    path: '/consortium-screens/deliverables',
    component: () => import('@/pages/consortium-screens/deliverables.vue'),
    meta: {
      //   breadcrumbs: () => [{ title: 'Consortium Screens' }, { title: 'Deliverables' }],
    },
  },

  { path: '/contact-us', component: () => import('@/pages/contact-us.vue') },
  {
    path: '/faq',
    component: () => import('@/pages/faq.vue'),
  },
  {
    path: '/webinars',
    component: () => import('@/pages/webinars.vue'),
  },
  {
    path: '/publications',
    component: () => import('@/pages/publications.vue'),
  },
  {
    path: '/white-papers/multiplexed-cancer-cell-line-combination-screening-using-prism',
    component: () =>
      import('@/pages/white-papers/multiplexed-cancer-cell-line-combination-screening-using-prism.vue'),
    meta: {
      breadcrumbs: () => [{ title: 'Publications', to: '/publications' }, { title: 'White Paper' }],
    },
  },
  {
    path: '/white-papers/prism-high-throughput-screening-of-antibody-drug-conjugates-uncovers-clinically-relevant-targets',
    component: () =>
      import('@/pages/white-papers/prism-high-throughput-screening-of-antibody-drug-conjugates-uncovers-clinically-relevant-targets.vue'),
    meta: {
      breadcrumbs: () => [{ title: 'Publications', to: '/publications' }, { title: 'White Paper' }],
    },
  },
  // {
  //   path: '/oncology-reference',
  //   component: () => import('@/pages/oncology-reference/manuscript.vue'),
  // },

  {
    path: '/oncology-reference/nominations',
    component: () => import('@/pages/oncology-reference/nominations.vue'),
    // meta: {
    //   breadcrumbs: () => [
    //     { title: 'Oncology Reference', to: '/oncology-reference' },
    //     { title: 'Nominations' },
    //   ],
    // },
  },

  // ─── Submissions layout ───────────────────────────────────────────────────
  {
    path: '/submission-hub/overview',
    component: () => import('@/submissions/index.vue'),
    meta: {
      layout: submissionsLayout,
    },
  },
  {
    path: '/submission-hub/quote-and-po',
    component: () => import('@/submissions/quote-and-po.vue'),
    meta: {
      layout: submissionsLayout,
      // breadcrumbs: () => [
      //   { title: 'Submissions', to: '/submission-hub' },
      //   { title: 'View Quote & Upload PO' },
      // ],
    },
  },
  {
    path: '/submission-hub/instructions',
    component: () => import('@/submissions/instructions/index.vue'),
    meta: {
      layout: submissionsLayout,
      // breadcrumbs: () => [
      //   { title: 'Submissions', to: '/submission-hub' },
      //   { title: 'Instructions' },
      // ],
    },
  },
  {
    // Where checkScreenRoute sends an unknown type. The "pick a screen" page, with a notice.
    path: '/submission-hub/instructions/not-found',
    component: () => import('@/submissions/instructions/index.vue'),
    meta: { layout: submissionsLayout },
  },
  {
    path: '/submission-hub/instructions/:screenType',
    redirect: (to) =>
      `/submission-hub/instructions/${to.params.screenType.toUpperCase()}/test-agent`,
  },
  {
    // One page for every instructions PDF; :document picks which (see pdf-page.vue).
    path: '/submission-hub/instructions/:screenType/:document(test-agent|shipping)',
    component: () => import('@/submissions/instructions/pdf-page.vue'),
    beforeEnter: checkScreenRoute,
    meta: {
      layout: submissionsLayout,
      // breadcrumbs: (route) => [
      //   { title: 'Submissions', to: '/submission-hub' },
      //   { title: 'Instructions', to: '/submission-hub/instructions' },
      //   { title: `${route.params.screenType} — ${route.params.document}` },
      // ],
    },
  },

  {
    path: '/submission-hub/forms',
    component: () => import('@/submissions/forms/index.vue'),
    meta: {
      layout: submissionsLayout,
      //   breadcrumbs: () => [{ title: 'Submissions', to: '/submission-hub' }, { title: 'Forms' }],
    },
  },
  {
    path: '/submission-hub/forms/not-found',
    component: () => import('@/submissions/forms/index.vue'),
    meta: { layout: submissionsLayout },
  },
  {
    path: '/submission-hub/forms/:screenType/:screenName',
    component: () => import('@/submissions/forms/screen-type.vue'),
    beforeEnter: checkScreenRoute,
    meta: {
      layout: submissionsLayout,
      // breadcrumbs: (route) => [
      //   { title: 'Submissions', to: '/submission-hub' },
      //   { title: 'Forms', to: '/submission-hub/forms' },
      //   { title: route.params.screenType },
      // ],
    },
  },
];

const redirects = [
  { path: '/submissions', redirect: '/submission-hub/overview' },
  {
    path: '/submissions/:pathMatch(.*)*',
    redirect: (to) => `/submission-hub/${[].concat(to.params.pathMatch).join('/')}`,
  },
  { path: '/submission-hub', redirect: '/submission-hub/overview' },
  { path: '/research/white-papers', redirect: '/publications' },
  { path: '/research/conference-abstracts', redirect: '/publications' },
  { path: '/research/publications', redirect: '/publications' },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 };
  },
  routes: [...setupLayouts(routes), ...redirects],
});

router.afterEach(() => {
  // HubSpot tracking (production only)
  if (import.meta.env.PROD && typeof window._hsq !== 'undefined' && window._hsq) {
    window._hsq.push(['setPath', window.location.pathname]);
    window._hsq.push(['trackPageView']);
  }
});

// Workaround for https://github.com/vitejs/vite/issues/11804
router.onError((err, to) => {
  if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
    if (!localStorage.getItem('vuetify:dynamic-reload')) {
      console.log('Reloading page to fix dynamic import error');
      localStorage.setItem('vuetify:dynamic-reload', 'true');
      location.assign(to.fullPath);
    } else {
      console.error('Dynamic import error, reloading page did not fix it', err);
    }
  } else {
    console.error(err);
  }
});

router.isReady().then(() => {
  localStorage.removeItem('vuetify:dynamic-reload');
});

export default router;
