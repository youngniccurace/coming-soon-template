/* =====================================================================
   CLIENT SETTINGS: almost everything you change per client is here.
   ---------------------------------------------------------------------
   1. Fill in the values below (leave a value as "" to hide that item).
   2. Edit the few lines marked "EDIT" at the top of index.html
      (page title + link-preview text, which must live in the HTML).
   3. Swap the images in assets/images/ (logo, favicon, background).
   See README.md for step-by-step help.
   ===================================================================== */

window.SITE_CONFIG = {

  /* ---------- Brand ---------- */
  brand: {
    name: "Client Name",                     // Shown in the footer and used in accessibility labels
    logo: "assets/images/logo.svg",          // "" = show the brand name as text instead of a logo
    logoAlt: "Client Name logo",
    logoWidth: 146,                          // Displayed size in px (keeps layout stable while loading)
    logoHeight: 42
  },

  /* ---------- Page text ---------- */
  text: {
    headline: "We'll be back",               // Main heading…
    headlineHighlight: "soon!",              // …and the coloured part after it ("" to skip)
    message: "We're giving our website a fresh new look. Leave your email and we'll let you know as soon as we're live.",
    language: "en"                           // <html lang>, e.g. "en", "sw", "fr"
  },

  /* ---------- Launch countdown ----------
     date:     the launch moment AS THE CLIENT SEES IT on their own clock,
               written "YYYY-MM-DD HH:MM" (24-hour). Set to "" to hide the countdown.
     timeZone: the client's time zone (IANA name). Common ones:
               Kenya          "Africa/Nairobi"
               UK             "Europe/London"
               USA East       "America/New_York"
               USA Central    "America/Chicago"
               USA Mountain   "America/Denver"
               USA Pacific    "America/Los_Angeles"
               Full list: https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
     Daylight saving (UK / USA) is handled automatically.                    */
  launch: {
    date: "2027-01-11 09:00",
    timeZone: "Africa/Nairobi",
    locale: "en-KE",                         // How the date is written, e.g. "en-US", "en-GB", "en-KE"
    showLaunchDate: true,                    // "Launching Monday, 11 January 2027 at 09:00 EAT"
    showVisitorTime: true,                   // Also show the time in the visitor's own zone when it differs
    labels: { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds" },
    introText: "Our new website launches in",
    launchDateText: "Launching {date}",      // {date} = launch time in the client's zone
    visitorTimeText: "({date} your time)",   // {date} = same moment in the visitor's zone
    launchedHeadline: "We're live!",         // These three replace the page text when the countdown ends
    launchedMessage: "Our new website is ready. Thanks for your patience.",
    launchedText: "",                        // Optional extra line below
    redirectUrl: ""                          // Optional: send visitors here once the countdown ends
  },

  /* ---------- Newsletter / email signup ----------
     provider: "formspree" | "mailchimp" | "custom" | "none"
     Only the block for the chosen provider is used.                          */
  newsletter: {
    provider: "formspree",
    placeholder: "Your email address",
    emailLabel: "Email address",             // Read aloud by screen readers
    buttonText: "Notify me",
    sendingMessage: "Sending…",
    invalidMessage: "Please enter a valid email address.",
    successMessage: "Thanks! We'll email you when we launch.",
    errorMessage: "Sorry, something went wrong. Please try again.",

    // formspree.io → create a form → copy the ID from https://formspree.io/f/XXXXXXXX
    formspree: { formId: "YOUR_FORMSPREE_ID" },

    // Mailchimp → Audience → Signup forms → Embedded forms → copy the form's action URL
    mailchimp: { actionUrl: "https://YOUR_ACCOUNT.usX.list-manage.com/subscribe/post?u=YOUR_U&id=YOUR_ID" },

    // Anything else (Brevo, Kit, Google Apps Script, your own backend…)
    custom: {
      actionUrl: "",
      method: "POST",
      fieldName: "email",                    // Name the service expects for the email field
      ajax: true                             // true = submit in the background; false = normal page submit
    }
  },

  /* ---------- Social links ----------
     Paste full URLs. Leave "" to hide an icon.
     WhatsApp: a full https://wa.me/ link, or just the number with country code (e.g. "254712345678"). */
  social: {
    facebook: "",
    instagram: "",
    x: "",
    linkedin: "",
    youtube: "",
    tiktok: "",
    whatsapp: ""
  },

  /* ---------- Contact (optional, "" to hide) ---------- */
  contact: {
    email: "",                               // e.g. "hello@client.com"
    phone: ""                                // e.g. "+254 712 345 678"
  },

  /* ---------- Look & feel ----------
     The button text is white, so pick accent colours dark enough to read on.
     Check them at https://webaim.org/resources/contrastchecker/ (aim for 4.5 or more). */
  theme: {
    accent: "#e00070",                       // Button gradient start
    accent2: "#cc4100",                      // Button gradient end
    highlight: "#ff4d57",                    // Highlighted headline word
    backgroundImage: "",                     // "" = default background; or e.g. "assets/images/client-bg.webp"
    overlay: 0.6                             // Darkness over the background, 0 (none) to 1 (black)
  },

  /* ---------- Footer credit (your studio) ---------- */
  credit: {
    text: "Website by YOUR STUDIO",          // "" to hide
    url: ""                                  // e.g. "https://yourstudio.com"
  }
};
