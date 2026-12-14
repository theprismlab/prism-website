// Screening schedule shown in the Submission Hub table (ScheduleTable.vue). One entry per table
// row; a row can hold several screens that share a submission window. Statuses are hardcoded
// (SCHEDULED, IN-PROGRESS, DATA_DELIVERED) except OPEN, which is never set here: the table
// shows OPEN, and links the screen names, only when the API reports a screen open.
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
