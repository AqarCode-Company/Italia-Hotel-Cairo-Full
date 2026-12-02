export interface OverviewDict {
  overview: { greeting: string; subtitle: string; placeholder: string };
  overviewCounts: {
    new: string;
    contacted: string;
    todayArrivals: string;
    last7Days: string;
    viewNew: string;
    viewContacted: string;
    viewTodayArrivals: string;
    viewLast7Days: string;
  };
  placeholder: { title: string; body: string };
  appName: string;
  loading: string;
  saving: string;
  comingSoon: string;
}
