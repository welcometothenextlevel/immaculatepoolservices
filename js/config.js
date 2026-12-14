/*
  Google reviews settings.

  googlePlaceId  : the business's Google Place ID (starts with "ChIJ...").
                   Find it at https://developers.google.com/maps/documentation/places/web-service/place-id
                   Setting only this makes "Leave a review" and "Read all reviews" open the right Google pages.

  googleApiKey   : a Google Maps Platform API key with "Places API (New)" enabled,
                   restricted to this website's address (HTTP referrer restriction).
                   With both set, the reviews section shows the live Google rating,
                   review count and latest 4 and 5 star reviews, so new reviews appear by themselves.

  Leave either blank and the site keeps showing the reviews written into the page.
*/
window.SITE_CONFIG = {
  googlePlaceId: '',
  googleApiKey: ''
};
