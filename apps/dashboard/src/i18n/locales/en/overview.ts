import type { OverviewDict } from "@/i18n/types/overview";

export const overview: OverviewDict = {
  appName: "Italia Hotel Cairo — Dashboard",
  loading: "Loading…",
  saving: "Saving…",
  comingSoon: "Coming soon",
  overview: {
    greeting: "Hello, {{name}}!",
    subtitle: "This is the Italia Hotel Cairo management dashboard.",
    placeholder: "Inquiry data will appear here soon.",
  },
  overviewCounts: {
    new: "New",
    contacted: "Contacted",
    todayArrivals: "Today's arrivals",
    last7Days: "Last 7 days",
    viewNew: "View new",
    viewContacted: "View contacted",
    viewTodayArrivals: "View today's arrivals",
    viewLast7Days: "View last 7 days",
  },
  placeholder: { title: "{{page}} — Coming soon", body: "This page is under construction." },
  errorState: {
    title: "Something went wrong",
    body: "Could not load this page. Please try again.",
    retry: "Try again",
  },
};
