/*
  Google reviews settings.

  googlePlaceId  : Kyle's verified Google Place ID (starts with "ChIJ...").
                   Find it at https://developers.google.com/maps/documentation/places/web-service/place-id
                   Leave this blank until the Place ID has been confirmed. Do not guess it.
                   Once it is set, "Leave Kyle a Google review" opens the Google review dialog
                   and "Read all reviews on Google" opens the matching Google reviews page.
                   While it is blank, those buttons keep the current Google search fallback.

  googleApiKey   : a Google Maps Platform API key with "Places API (New)" enabled,
                   restricted to this website's address (HTTP referrer restriction).
                   With both the Place ID and API key set, the reviews section shows the live Google rating,
                   review count and latest 4 and 5 star reviews, so new reviews appear by themselves.

  Leave either blank and the site keeps showing the reviews written into the page.
*/
window.SITE_CONFIG = {
  googlePlaceId: '',
  googleApiKey: ''
};
