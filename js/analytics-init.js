/* Google tag + Consent Mode v2 — analytics stays denied until the visitor accepts.
   Must load (not async/defer) before gtag.js so the consent defaults are queued first. */
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag('consent', 'default', {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  wait_for_update: 500
});
gtag('js', new Date());
gtag('config', 'G-HLLFFQ79LY');
