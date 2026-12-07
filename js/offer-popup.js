/* Offer pop-up: a native <dialog> that waits for the cookie box and
   stays away for 7 days once closed. Safe if localStorage is blocked. */
(function () {
  "use strict";

  var KEY = "lc_offer_popup_closed";
  var SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
  var PREFILL = "I'm interested in the Social Media Sort-Out";
  var DELAY_AFTER_LOAD = 1000;
  var DELAY_AFTER_COOKIE_CHOICE = 400;

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      /* storage unavailable */
    }
  }

  function storageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      /* storage unavailable */
    }
  }

  function closedRecently() {
    var until = Number(storageGet(KEY));
    if (!until) return false;
    if (Date.now() < until) return true;
    storageRemove(KEY);
    return false;
  }

  var dialog = document.getElementById("offer-dialog");
  if (!dialog || typeof dialog.showModal !== "function" || closedRecently()) return;

  var cta = document.getElementById("offer-dialog-cta");

  /* Never open over the cookie box: wait until the visitor has answered it. */
  function showWhenClear() {
    if (dialog.open || closedRecently()) return;

    var cookieBox = document.getElementById("cookie-consent");
    if (cookieBox && !cookieBox.hidden) {
      var observer = new MutationObserver(function () {
        if (!cookieBox.hidden) return;
        observer.disconnect();
        window.setTimeout(showWhenClear, DELAY_AFTER_COOKIE_CHOICE);
      });
      observer.observe(cookieBox, { attributes: true, attributeFilter: ["hidden"] });
      return;
    }

    dialog.showModal();
    /* Start focus on the heading, not a button, so no button opens with a focus ring. */
    var title = document.getElementById("offer-dialog-title");
    if (title) title.focus();
  }

  /* Remember the close straight away rather than waiting for the dialog's
     "close" event, which browsers can deliver late in a background tab. */
  function remember() {
    storageSet(KEY, String(Date.now() + SEVEN_DAYS));
  }

  function dismiss() {
    remember();
    if (dialog.open) dialog.close();
  }

  dialog.addEventListener("cancel", remember); /* Escape */
  dialog.addEventListener("close", remember); /* backstop for any other close */

  /* X, second button, and clicks outside the window (which land on the dialog itself). */
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog || event.target.closest("[data-offer-close]")) {
      dismiss();
    }
  });

  if (cta) {
    cta.addEventListener("click", function () {
      var message = document.getElementById("message");
      if (message && !String(message.value || "").trim()) {
        message.value = PREFILL;
      }
      var topic = document.getElementById("topic");
      if (topic) topic.value = "Digital marketing";
      dismiss();
      /* The link's own href then takes the visitor to #contact. */
    });
  }

  function schedule() {
    window.setTimeout(showWhenClear, DELAY_AFTER_LOAD);
  }

  if (document.readyState === "complete") {
    schedule();
  } else {
    window.addEventListener("load", schedule);
  }
})();
