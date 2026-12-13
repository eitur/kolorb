/**
 * How close the 2nd-place season's score has to be to the top score
 * (as an absolute point gap) for the result page to show it as
 * "also close to X". 10 questions worth 1 point each -> max gap is 10.
 * A gap of 2 means "lost by at most two votes".
 */
export const SECONDARY_TYPE_MAX_GAP = 2;

/**
 * Public address of the deployed site. Needed to build absolute URLs for
 * <link rel="alternate" hreflang> and Open Graph tags. Change this if the
 * site ever moves to another domain.
 */
export const SITE_URL = "https://kolorb.vercel.app";
