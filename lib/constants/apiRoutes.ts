export const API_ROUTES = {
  LANDING_PAGE: {
    GET_STATS: "/apis/landing-page/stats/",
  },
  ABOUT_US: {
    GET_LEADERSHIP: "/apis/about-us/leadership/",
  },
  ENQUIRIES: {
    SUBMIT_CONTACT: "/apis/enquiries/contact/",
    SUBMIT_JOIN: "/apis/enquiries/join/",
    SUBMIT_RETROFIT: "/apis/enquiries/retrofit/",
    SUBMIT_CAREER: "/apis/enquiries/career/",
  },
  VEHICLES: {
    GET_VEHICLES: "/apis/vehicles/",
    GET_VEHICLE: (slug: string) => `/apis/vehicles/${encodeURIComponent(slug)}/`,
  },
} as const;
