import { ASSAYS } from '@/utils/assays';

// Label and chip colour for each status the schedule table can show.
export const STATUS_META = {
  OPEN: {
    key: 'open',
    label: 'Window Open',
    color: 'teal-accent-4',
  },
  'IN-PROGRESS': {
    key: 'in-progress',
    label: 'In Progress',
    color: 'yellow-darken-2',
  },
  SCHEDULED: {
    key: 'scheduled',
    label: 'Scheduled',
    color: 'grey',
  },
  DATA_DELIVERED: {
    key: 'data-delivered',
    label: 'Data Delivered',
    color: 'blue',
  },
};

export function statusMeta(status) {
  return (
    STATUS_META[status] ?? {
      key: 'default',
      label: status ?? '',
      color: 'default',
    }
  );
}

// One entry per table row. A row can hold several screens that share a submission window.
// `submission_window` and `status` are hardcoded display values; the only status that is never
// hardcoded is OPEN, which comes from the API (see computedStatus).
export const SCHEDULE = [
  {
    screens: [{ screen_type: 'MTS', screen_name: 'MTS035' }],
    submission_window: 'January 11–22',
    status: 'SCHEDULED',
  },
  {
    screens: [{ screen_type: 'EPS', screen_name: 'EPS010' }],
    submission_window: 'April',
    status: 'SCHEDULED',
  },
  {
    screens: [
      { screen_type: 'MTS', screen_name: 'MTS036' },
      { screen_type: 'CPS', screen_name: 'CPS018' },
      { screen_type: 'APS', screen_name: 'APS010' },
      { screen_type: 'AIR', screen_name: 'AIR004' },
    ],
    submission_window: 'June',
    status: 'SCHEDULED',
  },
  // {
  //   screens: [{ screen_type: 'EPS', screen_name: 'EPS009 (PR1000)' }],
  //   submission_window: 'November 2–13',
  //   status: 'IN-PROGRESS',
  // },
];

// screenRouteStateFor: optional (screenName, screenType) => { status, message } lookup, e.g.
// screenStatusStore.screenRouteStateFor. A screen is open only when it IS the type's current
// screen (identity, from prism_screens) AND the type's submission window is currently OPEN
// (accessibility, from prism_submission_window_message).
function isScreenOpen(screen, screenRouteStateFor) {
  return screenRouteStateFor?.(screen.screen_name, screen.screen_type)?.status === 'valid';
}

// OPEN is never hardcoded: a row is OPEN when the API reports at least one of its screens open,
// which overrides the hardcoded status. Otherwise the hardcoded status is shown as-is.
export function computedStatus(item, screenRouteStateFor) {
  if (item.screens.some((screen) => isScreenOpen(screen, screenRouteStateFor))) return 'OPEN';
  return item.status;
}

// Distinct timepoints of a row's screens, e.g. '5-day' or '5-day, 10-day'.
function timePoints(item) {
  return [
    ...new Set(item.screens.map((s) => ASSAYS[s.screen_type]?.time_point).filter(Boolean)),
  ].join(', ');
}

export function formRoute(screen) {
  return `/submission-hub/forms/${screen.screen_type}/${screen.screen_name}`;
}

// Decorates a raw SCHEDULE entry with derived display fields. Each screen gets `open`, which
// says whether its name should link to the submission form.
export function enrichEntry(item, screenRouteStateFor) {
  const status = computedStatus(item, screenRouteStateFor);
  return {
    ...item,
    screens: item.screens.map((screen) => ({
      ...screen,
      open: isScreenOpen(screen, screenRouteStateFor),
    })),
    time_point: timePoints(item),
    status,
    statusMeta: statusMeta(status),
  };
}

// Convenience: enrich all SCHEDULE entries (useful for table displays).
export function enrichedSchedule(screenRouteStateFor) {
  return SCHEDULE.map((item) => enrichEntry(item, screenRouteStateFor));
}

export const FIELD_LABELS = {
  screens: 'Screen Name',
  time_point: 'Timepoint',
  submission_window: 'Submission Window',
  status: 'Screen Status',
};

// Fields rendered in the hub schedule table (screens and status need custom slots).
export const TABLE_FIELD_KEYS = ['screens', 'time_point', 'submission_window', 'status'];
