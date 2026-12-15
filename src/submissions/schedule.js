// Screening schedule shown in the Submission Hub table (ScheduleTable.vue). One entry per table
// row; a row can hold several screens that share a submission window.
//
// screenStatus is where the screens are in their lifecycle:
//   SCHEDULED       submission window hasn't opened yet
//   WINDOW_OPEN     never set here: shown automatically while the API reports the window open
//   IN_PROGRESS     window has closed and the screen is running
//   DATA_DELIVERED  data has been delivered
// When a row's window closes, the table goes back to the screenStatus written here, so change it
// from SCHEDULED to IN_PROGRESS at that point.
export const SCHEDULE = [
  {
    screens: [{ screenType: 'MTS', screenName: 'MTS035' }],
    submissionWindow: 'January 11–22',
    screenStatus: 'SCHEDULED',
  },
  {
    screens: [{ screenType: 'EPS', screenName: 'EPS010' }],
    submissionWindow: 'April',
    screenStatus: 'SCHEDULED',
  },
  {
    screens: [
      { screenType: 'MTS', screenName: 'MTS036' },
      { screenType: 'CPS', screenName: 'CPS018' },
      { screenType: 'APS', screenName: 'APS010' },
      { screenType: 'AIR', screenName: 'AIR004' },
    ],
    submissionWindow: 'June',
    screenStatus: 'SCHEDULED',
  },
  // {
  //   screens: [{ screenType: 'EPS', screenName: 'EPS009 (PR1000)' }],
  //   submissionWindow: 'November 2–13',
  //   screenStatus: 'IN_PROGRESS',
  // },
];
