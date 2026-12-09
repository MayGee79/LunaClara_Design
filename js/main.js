/* Formspree AJAX: queue the contact form init until the (deferred) library loads.
   generate_lead is sent only after Formspree reports success, and only when the
   visitor has already accepted analytics (see js/cookie-consent.js). */
function lcAnalyticsConsent() {
  try {
    return localStorage.getItem("lc_analytics_consent");
  } catch (err) {
    return null;
  }
}

function lcTrackGenerateLead(form) {
  if (lcAnalyticsConsent() !== "accepted") return;
  if (typeof window.gtag !== "function") return;
  var sourceInput = form.querySelector('input[name="source"]');
  var topicInput = form.querySelector('[name="topic"]');
  window.gtag("event", "generate_lead", {
    method: "contact_form",
    lead_source: sourceInput && sourceInput.value ? sourceInput.value : "lunaclara.studio contact form",
    form_id: form.id || "contact-form",
    topic: topicInput && topicInput.value ? topicInput.value : undefined
  });
}

if (document.getElementById("contact-form")) {
  window.formspree = window.formspree || function () { (window.formspree.q = window.formspree.q || []).push(arguments); };
  window.formspree("initForm", {
    formElement: "#contact-form",
    formId: "mqegjlgr",
    onSuccess: function () {
      var form = document.getElementById("contact-form");
      if (!form) return;
      try {
        lcTrackGenerateLead(form);
      } catch (err) {
        /* A tracking failure must not turn a successful send into an error. */
      }
      form.reset();
    }
  });
}

(function () {
  "use strict";

  var navToggle = document.getElementById("nav-toggle");
  var siteNav = document.getElementById("site-nav");
  var yearEl = document.getElementById("year");
  var contactForm = document.getElementById("contact-form");
  var logoLink = document.querySelector(".logo-link");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var open = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        siteNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  if (logoLink) {
    logoLink.addEventListener("click", function (e) {
      var href = logoLink.getAttribute("href") || "";
      if (href.charAt(0) !== "#") return;
      // Hash links can stick below the header; scroll to the true top instead.
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function initCarousels() {
    var carousels = document.querySelectorAll("[data-carousel]");
    carousels.forEach(function (carousel) {
      var viewport = carousel.querySelector(".carousel-viewport");
      var track = carousel.querySelector(".carousel-track");
      var slides = carousel.querySelectorAll(".carousel-slide");
      var dotsRoot = carousel.querySelector(".carousel-dots");
      var toolbar = carousel.querySelector(".carousel-toolbar");

      if (!viewport || !track || !slides.length || !dotsRoot) return;

      var count = slides.length;
      var index = 0;
      var fitPortrait = carousel.closest("#dragonfly");

      function slideAspect(img) {
        if (!img) return 0;
        var nw = img.naturalWidth || parseInt(img.getAttribute("width"), 10) || 0;
        var nh = img.naturalHeight || parseInt(img.getAttribute("height"), 10) || 0;
        if (!nw || !nh) return 0;
        return nw / nh;
      }

      /* Portrait slides on the homepage Dragonfly carousel grow to the card
         width. Landscape slides leave the short CSS frame alone. */
      function fitDragonflyPortrait() {
        if (!fitPortrait) return;
        var img = slides[index].querySelector("img");
        var aspect = slideAspect(img);
        if (!aspect || aspect >= 1) {
          viewport.classList.remove("is-portrait");
          viewport.style.removeProperty("--slide-h");
          return;
        }
        var slideStyle = window.getComputedStyle(slides[index]);
        var padX = parseFloat(slideStyle.paddingLeft) + parseFloat(slideStyle.paddingRight);
        var padY = parseFloat(slideStyle.paddingTop) + parseFloat(slideStyle.paddingBottom);
        var innerW = viewport.clientWidth - padX;
        if (innerW < 1) return;
        var borderY = viewport.offsetHeight - viewport.clientHeight;
        var natural = innerW / aspect + padY + borderY;
        /* Wide tablets would otherwise grow past a comfortable scroll.
           Desktop cards are narrow enough that this cap does not kick in. */
        var h = Math.round(Math.min(natural, 1100));
        viewport.style.setProperty("--slide-h", h + "px");
        viewport.classList.add("is-portrait");
      }

      function layout() {
        fitDragonflyPortrait();
        var w = viewport.offsetWidth;
        if (!w) return;
        for (var i = 0; i < slides.length; i++) {
          slides[i].style.flex = "0 0 " + w + "px";
        }
        track.style.transform = "translateX(" + -index * w + "px)";
      }

      function updateDots() {
        var dots = dotsRoot.querySelectorAll(".carousel-dot");
        for (var j = 0; j < dots.length; j++) {
          if (j === index) dots[j].setAttribute("aria-current", "true");
          else dots[j].removeAttribute("aria-current");
        }
      }

      function update() {
        layout();
        updateDots();
      }

      if (count <= 1) {
        if (toolbar) toolbar.hidden = true;
        window.addEventListener("resize", layout);
        layout();
        return;
      }

      if (toolbar) toolbar.hidden = false;

      dotsRoot.innerHTML = "";
      for (var d = 0; d < count; d++) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", "Go to image " + (d + 1) + " of " + count);
        if (d === 0) dot.setAttribute("aria-current", "true");
        (function (di) {
          dot.addEventListener("click", function () {
            index = di;
            update();
          });
        })(d);
        dotsRoot.appendChild(dot);
      }

      if (fitPortrait) {
        for (var s = 0; s < slides.length; s++) {
          var img = slides[s].querySelector("img");
          if (!img || img.complete) continue;
          img.addEventListener("load", layout);
        }
      }

      window.addEventListener("resize", layout);
      update();
    });
  }

  initCarousels();

  if (contactForm) {
    // Form submission handled by Formspree Ajax SDK (loaded in index.html)
  }
})();
