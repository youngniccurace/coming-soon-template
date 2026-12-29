# Coming Soon template

A fast, accessible "Coming Soon / Under Maintenance" page you can set up for a new client in about 10 minutes.
It's plain HTML, CSS and JavaScript, with no build tools and nothing to install.

![The page on a desktop, a tablet and a phone](docs/screenshots/devices.jpg)

- One settings file (`config.js`) for each client
- Responsive: tested from 320 px phones up to desktop, including a phone held sideways
- Countdown that uses the client's time zone (Kenya, UK, USA…), with daylight saving handled automatically
- Email signup through **Formspree**, **Mailchimp** or any other service
- Social icons appear only for the links you fill in (Facebook, Instagram, X, LinkedIn, YouTube, TikTok, WhatsApp)
- Accessible: labelled form, visible keyboard focus, screen-reader friendly, respects "reduce motion"
- Light: no frameworks, WebP background, only 3 font weights

---

## Screenshots

| Desktop (1440 × 900) | Tablet (820 × 1180) | Phone (390 × 844) |
|:---:|:---:|:---:|
| <img src="docs/screenshots/desktop.jpg" alt="Desktop view: signup field and button side by side" width="440"> | <img src="docs/screenshots/tablet.jpg" alt="Tablet view: same layout, centred on a tall screen" width="200"> | <img src="docs/screenshots/phone.jpg" alt="Phone view: signup button stacked under the email field" width="140"> |

The screenshots use the template's placeholder text, with all seven social icons switched on.
On phones the signup button moves under the email field, and the four countdown circles shrink to stay on one row.

---

## Files

```
index.html            Page structure + the EDIT block in <head> (title, link preview)
config.js             ← ALL client settings live here
assets/css/style.css  Styles (colours can be overridden from config.js)
assets/js/main.js     Page logic (normally no need to touch)
assets/images/        logo.svg, favicon.svg (placeholders), bg.webp + bg.jpg (background)
docs/screenshots/     Pictures for this README (not needed on the live site)
```

---

## New client checklist

1. **Copy the whole folder** and rename it for the client, e.g. `acme-coming-soon/`.
2. **Edit `config.js`.** Every option has a comment next to it. Leave a value as `""` to hide that item.
3. **Edit the `EDIT` block in `index.html`** (inside `<head>`): page title, description, link-preview text and picture.
   Change `YOUR-DOMAIN.com` to the client's real address, or the preview picture won't show.
   These must be in the HTML itself, because WhatsApp, Facebook and LinkedIn previews don't run JavaScript.
4. **Replace the images** in `assets/images/`:
   - `logo.svg`: replace it, or add a PNG and point `brand.logo` in `config.js` to it. Then update `logoWidth` / `logoHeight` (the size you want it *shown*, e.g. half the real pixel size for sharp screens). No logo yet? Set `logo: ""` and the brand name is shown as text.
   - `favicon.svg`: replace it, or add a PNG and change the `rel="icon"` line in `index.html` (for a PNG, also remove `type="image/svg+xml"`).
   - Background: replace `bg.webp` **and** `bg.jpg` (keep the names), or add a new file and set `theme.backgroundImage` in `config.js`. Use about 1920 px wide and under 200 KB.
5. **Open `index.html`** in a browser (or a local server) and check everything.
6. **Before going live:** remove the `noindex` line in `index.html` if the client wants to appear in Google, and connect the newsletter (see below). Send yourself a real test signup.

---

## Countdown and time zones

Write the launch time **the way the client says it**, on their own clock, and add their time zone:

```js
launch: {
  date: "2027-01-11 09:00",       // 24-hour format: YYYY-MM-DD HH:MM
  timeZone: "Africa/Nairobi",
  locale: "en-KE"
}
```

Every visitor counts down to the same moment, wherever they are. The page shows
*"Launching Monday, 11 January 2027 at 09:00 EAT"*. A visitor in another time zone also sees
the time in their own zone, e.g. *"(Monday, 11 January 2027 at 06:00 GMT your time)"*.

| Client in | `timeZone` | `locale` |
|---|---|---|
| Kenya | `Africa/Nairobi` | `en-KE` |
| UK | `Europe/London` | `en-GB` |
| USA, Eastern (NY, Miami) | `America/New_York` | `en-US` |
| USA, Central (Chicago, Texas) | `America/Chicago` | `en-US` |
| USA, Mountain (Denver) | `America/Denver` | `en-US` |
| USA, Arizona (no DST) | `America/Phoenix` | `en-US` |
| USA, Pacific (LA, Seattle) | `America/Los_Angeles` | `en-US` |

Other places: [list of time zone names](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones).

- **No countdown:** set `date: ""`.
- **When it reaches zero**, the timer and signup form disappear and the page shows `launchedHeadline` and `launchedMessage`. Set `redirectUrl` to send visitors to the new site automatically.
- **Other languages:** change `text`, `labels`, `introText`, `launchDateText`, the `newsletter` messages and `locale` (e.g. `"sw-KE"` for Swahili dates).

---

## Newsletter signup

Set `newsletter.provider` in `config.js`, then fill in that provider's block.
Until it's set up, the form shows "Signup isn't connected yet", so you'll notice before launch.

### Formspree (easiest, free tier)
1. Sign up at formspree.io → **New form**.
2. Copy the ID from the endpoint `https://formspree.io/f/abcdwxyz`.
3. ```js
   provider: "formspree",
   formspree: { formId: "abcdwxyz" }
   ```
Formspree emails each signup to the client and stores the list.

### Mailchimp
1. Mailchimp → **Audience → Signup forms → Embedded forms**.
2. In the generated code, copy the URL inside `action="…"`. It looks like
   `https://xxxx.us21.list-manage.com/subscribe/post?u=123abc&id=456def`.
3. ```js
   provider: "mailchimp",
   mailchimp: { actionUrl: "https://xxxx.us21.list-manage.com/subscribe/post?u=123abc&id=456def" }
   ```
Visitors stay on the page; Mailchimp's own messages (like "already subscribed") are shown in the form.

### Any other service (Brevo, Kit, Google Sheets script, your own backend)
```js
provider: "custom",
custom: {
  actionUrl: "https://example.com/subscribe",
  method: "POST",
  fieldName: "email",   // the field name the service expects
  ajax: true            // false = normal form submit (use if the service redirects or blocks background requests)
}
```

### No signup form
```js
provider: "none"
```

---

## Colours and branding

```js
theme: {
  accent: "#e00070",     // button gradient (dark enough for white text)
  accent2: "#cc4100",
  highlight: "#ff4d57",  // coloured headline word
  backgroundImage: "",   // custom image path, or "" for the default
  overlay: 0.6           // raise this if text is hard to read on a bright photo
}
```

Your studio credit appears in the footer: set `credit.text` and `credit.url`.

---

## Previewing locally

Double-clicking `index.html` works. For the most realistic test (and for Formspree),
run a tiny local server from this folder:

```
python -m http.server 8000
```
then open http://localhost:8000.

---

## Credits

Built and maintained by **[youngniccurace](https://github.com/youngniccurace)**.
Originally based on the free "Shortly" coming-soon page by AngryStudio.
