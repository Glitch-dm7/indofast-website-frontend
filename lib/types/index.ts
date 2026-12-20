/** Display strings supplied by Django; never coerce or append units/suffixes. */
export interface LandingPageStats {
  total_swaps: string;
  vehicles_onboarded: string;
  km_travelled: string;
  swapping_stations: string;
  co2_saved_metric_tons: string;
}

/** Error fields returned by the backend; endpoint-specific types belong here too. */
export interface ApiErrorResponse {
  detail?: string;
  message?: string;
  non_field_errors?: string[];
  [field: string]: unknown;
}
