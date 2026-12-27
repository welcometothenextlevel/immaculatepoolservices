/* GA4 lead-conversion events. Loaded on every page after the Google tag. */
(function () {
  'use strict';

  function sendEvent(name, params) {
    if (typeof window.gtag !== 'function') return;
    var payload = params || {};
    payload.transport_type = 'beacon';
    window.gtag('event', name, payload);
  }

  function closestLink(target) {
    var el = target;
    if (el && el.nodeType !== 1) el = el.parentElement;
    return el && el.closest ? el.closest('a[href]') : null;
  }

  function linkText(link) {
    var text = (link.getAttribute('aria-label') || link.textContent || '').replace(/\s+/g, ' ').trim();
    return text;
  }

  function ctaLocation(link) {
    if (link.closest('.callbar')) return 'sticky';
    if (link.closest('.site-header')) return 'header';
    if (link.closest('.site-footer')) return 'footer';
    if (link.closest('.hero') || link.closest('.page-head')) return 'hero';
    return 'page body';
  }

  document.addEventListener('click', function (e) {
    var link = closestLink(e.target);
    if (!link) return;
    var href = link.getAttribute('href') || '';

    if (href.indexOf('tel:') === 0) {
      sendEvent('phone_call_click', {
        event_category: 'lead',
        phone_number: href.replace(/^tel:/i, ''),
        link_text: linkText(link),
        page_path: window.location.pathname,
        cta_location: ctaLocation(link)
      });
      return;
    }

    if (href.indexOf('mailto:') === 0) {
      sendEvent('email_click', {
        event_category: 'lead',
        email_address: href.replace(/^mailto:/i, '').split('?')[0],
        page_path: window.location.pathname
      });
    }
  });

  /* Fired from main.js only after a quote form passes validation. */
  window.IPS_TRACK_QUOTE_SUBMIT = function (form) {
    var serviceEl = form && form.elements ? form.elements.service : null;
    sendEvent('quote_form_submit', {
      event_category: 'lead',
      page_path: window.location.pathname,
      service: serviceEl && serviceEl.value ? serviceEl.value : ''
    });
  };
})();
