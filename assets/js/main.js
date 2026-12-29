/* =====================================================================
   Coming Soon template: page logic.
   You normally don't need to edit this file. All client settings live in
   config.js. Sections:
     1. Helpers
     2. Brand, text & theme
     3. Countdown (time-zone aware)
     4. Newsletter (Formspree / Mailchimp / custom)
     5. Social links, contact & footer
   ===================================================================== */
(function () {
  "use strict";

  var config = window.SITE_CONFIG;
  if (!config) {
    console.error("SITE_CONFIG not found. Make sure config.js loads before main.js.");
    return;
  }

  /* ------------------------------------------------------------------
     1. Helpers
     ------------------------------------------------------------------ */
  function $(id) { return document.getElementById(id); }

  function setText(id, value) {
    var el = $(id);
    if (el && value) el.textContent = value;
  }

  /** Like setText, but an empty string "" in config.js hides the element. */
  function setTextOrHide(id, value) {
    if (value === "") hide($(id));
    else setText(id, value);
  }

  function show(el) { if (el) el.hidden = false; }
  function hide(el) { if (el) el.hidden = true; }

  /** True while a config value still holds a template placeholder like "YOUR_…". */
  function isPlaceholder(value) {
    return !value || /YOUR_/.test(value);
  }

  /* ------------------------------------------------------------------
     2. Brand, text & theme
     ------------------------------------------------------------------ */
  function applyBrandAndText() {
    var brand = config.brand || {};
    var text = config.text || {};

    if (text.language) document.documentElement.lang = text.language;

    var logo = $("logo");
    if (brand.logo) {
      logo.src = brand.logo;
      logo.alt = brand.logoAlt || brand.name || "";
      if (brand.logoWidth) logo.width = brand.logoWidth;
      if (brand.logoHeight) logo.height = brand.logoHeight;
    } else {
      // No logo yet: show the brand name as text instead.
      hide(logo);
      setText("logo-text", brand.name);
      show($("logo-text"));
    }

    var headline = $("headline");
    if (text.headline) {
      headline.textContent = text.headline + (text.headlineHighlight ? " " : "");
      if (text.headlineHighlight) {
        var span = document.createElement("span");
        span.className = "highlight";
        span.textContent = text.headlineHighlight;
        headline.appendChild(span);
      }
    }
    setTextOrHide("message", text.message);
  }

  function applyTheme() {
    var theme = config.theme || {};
    var root = document.documentElement.style;
    if (theme.accent) root.setProperty("--accent", theme.accent);
    if (theme.accent2) root.setProperty("--accent-2", theme.accent2);
    if (theme.highlight) root.setProperty("--highlight", theme.highlight);
    if (typeof theme.overlay === "number") root.setProperty("--overlay", theme.overlay);
    if (theme.backgroundImage) {
      // Make the path absolute; otherwise CSS would resolve it relative to assets/css/.
      var bgUrl = new URL(theme.backgroundImage, document.baseURI).href;
      root.setProperty("--bg-image", 'url("' + bgUrl + '")');
    }
  }

  /* ------------------------------------------------------------------
     3. Countdown (time-zone aware)
     The launch date is written as the client's local wall-clock time
     (e.g. "2027-01-11 09:00" in "Africa/Nairobi"). We convert it to an
     exact moment, so every visitor, anywhere in the world, counts down
     to the same instant. Daylight saving time is handled by the browser.
     ------------------------------------------------------------------ */

  /** Offset (ms) of `timeZone` from UTC at the instant `timestamp`. */
  function timeZoneOffset(timestamp, timeZone) {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).formatToParts(new Date(timestamp));

    var get = function (type) {
      return Number(parts.find(function (p) { return p.type === type; }).value);
    };
    var asUtc = Date.UTC(get("year"), get("month") - 1, get("day"),
                         get("hour"), get("minute"), get("second"));
    return asUtc - Math.floor(timestamp / 1000) * 1000;
  }

  /** "2027-01-11 09:00" in "Europe/London" gives a UTC timestamp, or NaN if invalid. */
  function zonedTimeToTimestamp(dateString, timeZone) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(String(dateString).trim());
    if (!m) return NaN;

    var wallClock = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    // Reject impossible dates such as "2027-02-31" instead of silently rolling over.
    var check = new Date(wallClock);
    if (check.getUTCMonth() !== +m[2] - 1 || check.getUTCDate() !== +m[3] ||
        check.getUTCHours() !== +(m[4] || 0) || check.getUTCMinutes() !== +(m[5] || 0)) return NaN;

    // Two passes so dates on either side of a daylight-saving change resolve correctly.
    var guess = wallClock - timeZoneOffset(wallClock, timeZone);
    return wallClock - timeZoneOffset(guess, timeZone);
  }

  function formatDate(timestamp, timeZone, locale) {
    return new Intl.DateTimeFormat(locale || undefined, {
      timeZone: timeZone,
      weekday: "long", day: "numeric", month: "long", year: "numeric",
      hour: "2-digit", minute: "2-digit", timeZoneName: "short"
    }).format(new Date(timestamp));
  }

  function setupCountdown() {
    var launch = config.launch || {};
    var section = $("countdown");
    if (!launch.date) return;                       // Countdown turned off

    var target;
    try {
      target = zonedTimeToTimestamp(launch.date, launch.timeZone || "UTC");
    } catch (err) {
      console.error('Unknown time zone "' + launch.timeZone + '" in config.js (launch.timeZone).', err);
      return;
    }
    if (isNaN(target)) {
      console.error('launch.date in config.js must be a real date like "2027-01-11 09:00". Got: ' + launch.date);
      return;
    }

    // Labels & intro text
    var labels = launch.labels || {};
    ["days", "hours", "minutes", "seconds"].forEach(function (unit) {
      setText("label-" + unit, labels[unit]);
    });
    setTextOrHide("countdown-intro", launch.introText);

    // "Launching Monday, 11 January 2027 at 09:00 EAT (that's 06:00 GMT your time)"
    if (launch.showLaunchDate !== false) {
      var tz = launch.timeZone || "UTC";
      var line = (launch.launchDateText || "Launching {date}")
        .replace("{date}", formatDate(target, tz, launch.locale));

      var visitorOffset = -new Date(target).getTimezoneOffset() * 60000;
      if (launch.showVisitorTime !== false && visitorOffset !== timeZoneOffset(target, tz)) {
        line += " " + (launch.visitorTimeText || "({date} your time)")
          .replace("{date}", formatDate(target, undefined, launch.locale));
      }
      setText("launch-date", line);
      show($("launch-date"));
    }

    var els = { days: $("days"), hours: $("hours"), minutes: $("minutes"), seconds: $("seconds") };
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };

    function finish() {
      hide(section);
      hide($("newsletter"));                        // Nothing left to be notified about
      if (launch.launchedHeadline) setText("headline", launch.launchedHeadline);
      setTextOrHide("message", launch.launchedMessage);
      var launched = $("launched");
      setText("launched", launch.launchedText);
      if (launch.launchedText) show(launched);
      if (launch.redirectUrl) {
        setTimeout(function () { window.location.href = launch.redirectUrl; }, 3000);
      }
    }

    function tick() {
      var remaining = Math.floor((target - Date.now()) / 1000);
      if (remaining <= 0) { finish(); return; }

      els.days.textContent = Math.floor(remaining / 86400);
      els.hours.textContent = pad(Math.floor(remaining % 86400 / 3600));
      els.minutes.textContent = pad(Math.floor(remaining % 3600 / 60));
      els.seconds.textContent = pad(remaining % 60);

      // Wake up right at the start of the next second (no drift).
      setTimeout(tick, 1000 - (Date.now() % 1000));
    }

    show(section);
    tick();
  }

  /* ------------------------------------------------------------------
     4. Newsletter
     ------------------------------------------------------------------ */
  function setupNewsletter() {
    var nl = config.newsletter || {};
    var provider = (nl.provider || "none").toLowerCase();
    if (provider === "none") return;

    var form = $("newsletter");
    var input = $("email");
    var button = $("newsletter-button");
    var status = $("form-status");

    if (nl.placeholder) input.placeholder = nl.placeholder;
    setText("newsletter-button", nl.buttonText);
    setText("email-label", nl.emailLabel);
    show(form);

    var custom = nl.custom || {};
    if (provider === "custom" && custom.fieldName) input.name = custom.fieldName;

    // A plain (non-background) submit to a custom endpoint: let the browser do it.
    if (provider === "custom" && custom.ajax === false && custom.actionUrl) {
      form.action = custom.actionUrl;
      form.method = custom.method || "POST";
      form.removeAttribute("novalidate");
      return;
    }

    function setStatus(message, type) {
      status.textContent = message || "";
      status.className = "form-status" + (type ? " is-" + type : "");
      input.setAttribute("aria-invalid", type === "error" ? "true" : "false");
      if (type === "error") input.setAttribute("aria-describedby", "form-status");
    }

    function setBusy(busy) {
      button.disabled = busy;
      form.setAttribute("aria-busy", busy ? "true" : "false");
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!input.value.trim() || !input.checkValidity()) {
        setStatus(nl.invalidMessage || "Please enter a valid email address.", "error");
        input.focus();
        return;
      }
      // Bots fill in the hidden field; quietly pretend it worked.
      if (form.elements._gotcha.value) {
        setStatus(nl.successMessage, "success");
        return;
      }

      var send = senders[provider];
      if (!send) {
        console.error('Unknown newsletter.provider "' + provider + '" in config.js.');
        setStatus(nl.errorMessage, "error");
        return;
      }

      setBusy(true);
      setStatus(nl.sendingMessage || "Sending…");
      send(input.value.trim(), nl)
        .then(function () {
          setStatus(nl.successMessage, "success");
          form.reset();
        })
        .catch(function (err) {
          console.error("Newsletter signup failed:", err);
          setStatus((err && err.userMessage) || nl.errorMessage, "error");
        })
        .then(function () { setBusy(false); });
    });

    if (!isConfigured(provider, nl)) {
      console.warn("Newsletter provider \"" + provider + "\" is not set up yet. Fill in its details in config.js.");
    }
  }

  function isConfigured(provider, nl) {
    if (provider === "formspree") return !isPlaceholder((nl.formspree || {}).formId);
    if (provider === "mailchimp") return !isPlaceholder((nl.mailchimp || {}).actionUrl);
    if (provider === "custom") return !isPlaceholder((nl.custom || {}).actionUrl);
    return false;
  }

  function notConfiguredError(provider) {
    var err = new Error(provider + " is not configured in config.js");
    err.userMessage = "Signup isn't connected yet (set up \"" + provider + "\" in config.js).";
    return err;
  }

  var senders = {
    /* Formspree: https://formspree.io/f/{formId} with a JSON response */
    formspree: function (email, nl) {
      var id = (nl.formspree || {}).formId;
      if (isPlaceholder(id)) return Promise.reject(notConfiguredError("formspree"));

      return fetch("https://formspree.io/f/" + encodeURIComponent(id), {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData($("newsletter"))
      }).then(function (res) {
        if (res.ok) return;
        return res.json().catch(function () { return {}; }).then(function (data) {
          var err = new Error("Formspree responded " + res.status);
          if (data.errors && data.errors.length) {
            err.userMessage = data.errors.map(function (e) { return e.message; }).join(" ");
          }
          throw err;
        });
      });
    },

    /* Mailchimp: uses the embedded-form URL through its JSONP endpoint, so
       visitors stay on the page instead of being sent to Mailchimp. */
    mailchimp: function (email, nl) {
      var actionUrl = (nl.mailchimp || {}).actionUrl;
      if (isPlaceholder(actionUrl)) return Promise.reject(notConfiguredError("mailchimp"));

      return new Promise(function (resolve, reject) {
        var url = new URL(actionUrl.replace(/&amp;/g, "&"));
        url.pathname = url.pathname.replace(/\/post\/?$/, "/post-json");
        var callback = "mailchimpCallback" + Date.now();
        url.searchParams.set("EMAIL", email);
        url.searchParams.set("c", callback);
        // Mailchimp's own bot trap field
        url.searchParams.set("b_" + url.searchParams.get("u") + "_" + url.searchParams.get("id"), "");

        var script = document.createElement("script");
        var timer = setTimeout(function () { cleanup(); reject(new Error("Mailchimp timed out")); }, 10000);

        function cleanup() {
          clearTimeout(timer);
          delete window[callback];
          script.remove();
        }

        window[callback] = function (data) {
          cleanup();
          if (data && data.result === "success") return resolve();
          var err = new Error("Mailchimp: " + (data && data.msg));
          // Mailchimp messages may contain HTML and a "0 - " prefix: keep the plain text.
          var plain = new DOMParser().parseFromString((data && data.msg) || "", "text/html").body.textContent;
          err.userMessage = plain.replace(/^\d+\s*-\s*/, "") || null;
          reject(err);
        };
        script.onerror = function () { cleanup(); reject(new Error("Could not reach Mailchimp")); };
        script.src = url.toString();
        document.body.appendChild(script);
      });
    },

    /* Any endpoint that accepts a form POST and allows cross-site requests (CORS).
       If the service doesn't allow CORS, set custom.ajax to false in config.js. */
    custom: function (email, nl) {
      var c = nl.custom || {};
      if (isPlaceholder(c.actionUrl)) return Promise.reject(notConfiguredError("custom"));

      var field = c.fieldName || "email";
      var request;
      if ((c.method || "POST").toUpperCase() === "GET") {
        // GET requests can't have a body, so the email goes in the URL.
        var url = new URL(c.actionUrl, document.baseURI);
        url.searchParams.set(field, email);
        request = fetch(url);
      } else {
        var body = new FormData();
        body.append(field, email);
        request = fetch(c.actionUrl, { method: "POST", body: body });
      }
      return request.then(function (res) {
        if (!res.ok) throw new Error("Server responded " + res.status);
      });
    }
  };

  /* ------------------------------------------------------------------
     5. Social links, contact & footer
     ------------------------------------------------------------------ */
  var SOCIAL = {
    facebook: { label: "Facebook", path: "M23.9981 11.9991C23.9981 5.37216 18.626 0 11.9991 0C5.37216 0 0 5.37216 0 11.9991C0 17.9882 4.38789 22.9522 10.1242 23.8524V15.4676H7.07758V11.9991H10.1242V9.35553C10.1242 6.34826 11.9156 4.68714 14.6564 4.68714C15.9692 4.68714 17.3424 4.92149 17.3424 4.92149V7.87439H15.8294C14.3388 7.87439 13.8739 8.79933 13.8739 9.74824V11.9991H17.2018L16.6698 15.4676H13.8739V23.8524C19.6103 22.9522 23.9981 17.9882 23.9981 11.9991Z" },
    instagram: { label: "Instagram", path: "M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z" },
    x: { label: "X (Twitter)", path: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" },
    linkedin: { label: "LinkedIn", path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" },
    youtube: { label: "YouTube", path: "M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z" },
    tiktok: { label: "TikTok", path: "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" },
    whatsapp: { label: "WhatsApp", path: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" }
  };

  function socialUrl(network, value) {
    if (network === "whatsapp" && !/^https?:/i.test(value)) {
      return "https://wa.me/" + value.replace(/\D/g, "");   // "254 712 345 678" → wa.me/254712345678
    }
    return value;
  }

  function setupSocial() {
    var links = config.social || {};
    var brandName = (config.brand || {}).name || "Us";
    var list = $("social-list");
    var svgNS = "http://www.w3.org/2000/svg";
    var count = 0;

    Object.keys(SOCIAL).forEach(function (network) {
      var value = (links[network] || "").trim();
      if (!value) return;

      var a = document.createElement("a");
      a.href = socialUrl(network, value);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", brandName + " on " + SOCIAL[network].label + " (opens in a new tab)");

      var svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      var path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", SOCIAL[network].path);
      svg.appendChild(path);
      a.appendChild(svg);

      var li = document.createElement("li");
      li.appendChild(a);
      list.appendChild(li);
      count++;
    });

    if (count) show($("social"));
  }

  function setupContact() {
    var contact = config.contact || {};
    var el = $("contact");
    var parts = [];

    if (contact.email) {
      var mail = document.createElement("a");
      mail.href = "mailto:" + contact.email;
      mail.textContent = contact.email;
      parts.push(mail);
    }
    if (contact.phone) {
      var tel = document.createElement("a");
      tel.href = "tel:" + contact.phone.replace(/[^\d+]/g, "");
      tel.textContent = contact.phone;
      parts.push(tel);
    }
    if (!parts.length) return;

    parts.forEach(function (node, i) {
      if (i) el.appendChild(document.createTextNode(" · "));
      el.appendChild(node);
    });
    show(el);
  }

  function setupFooter() {
    var brandName = (config.brand || {}).name;
    var credit = config.credit || {};

    if (brandName) setText("copyright", "© " + new Date().getFullYear() + " " + brandName + ".");

    if (credit.text) {
      var target = $("credit");
      if (credit.url) {
        var a = document.createElement("a");
        a.href = credit.url;
        a.textContent = credit.text;
        target.appendChild(a);
      } else {
        target.textContent = credit.text;
      }
    }
  }

  /* ------------------------------------------------------------------
     Start
     ------------------------------------------------------------------ */
  applyTheme();
  applyBrandAndText();
  setupNewsletter();
  setupCountdown();      // After the newsletter, so it can hide the form once launched
  setupSocial();
  setupContact();
  setupFooter();
})();
