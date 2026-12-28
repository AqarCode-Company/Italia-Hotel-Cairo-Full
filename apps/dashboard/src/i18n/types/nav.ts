export interface NavDict {
  nav: {
    overview: string;
    inquiries: string;
    reports: string;
    rooms: string;
    rates: string;
    wifi: string;
    media: string;
    users: string;
    audit: string;
  };
  topbar: {
    openMenu: string;
    closeMenu: string;
    toggleTheme: string;
    switchToEn: string;
    switchToAr: string;
    signOut: string;
    myAccount: string;
  };
  sidebar: { expand: string; collapse: string };
  roles: { admin: string; reception: string };
}
