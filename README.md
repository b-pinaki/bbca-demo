<p align="center"><img src="brand/bbca-logo.svg" width="160" alt="BBCA logo"></p>

# BBCA Web + App: demo

A working demo of a website and phone app for the Basanta Bihar Cultural Association, Belghoria, Kolkata 700056.

**This is a demo for internal review.** All names, phone numbers, figures and dates are samples. Nothing is sent anywhere. Each visitor's changes stay in their own browser.

## Try it

Open the demo link. Tap **Log in**, then use the **Demo login** box.

| Username | Password | Opens as |
|---|---|---|
| `admin` | `123` | Committee desk: approvals, complaints, announcements, events and moderation |
| `resident` | `123` | Resident: dashboard, dues, complaints and notification settings |

Other ways in:

- The **Visitor / Resident / Committee** bar at the top switches views in one tap.
- Mobile login with any number. The demo code is `123456`.
- **Reset demo** in the top bar clears all test changes.

## What it covers

- **About:** association structure, office bearers, eminent residents, registration and login
- **History:** timeline of Basanta Bihar and the association
- **Events:** calendar of Pujas, programmes and meetings, with a Durga Puja hub
- **Resources:** bylaws, FAQs, code of conduct, audit reports and meeting minutes
- **Residents' forum:** official announcements, complaints with tracking and a discussion board
- **Media:** social links, e-magazine, gallery and important contacts
- **Committee desk:** member approvals, complaint handling, announcements by app, email and WhatsApp, event creation and moderation

The interface works in English, Bengali and Hindi. It installs on a phone like an app and opens offline.

## Run it on your computer

No build step is needed. Serve the folder with any static web server.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish with GitHub Pages

1. Open the repository **Settings**, then **Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Pick the `main` branch and the `/ (root)` folder. Save.
4. The demo appears at `https://<username>.github.io/<repository>/` after a minute or two.

## Files

| Path | Contents |
|---|---|
| `index.html` | Page shell |
| `css/app.css` | Styles and colours |
| `js/app.js` | Pages, demo logic and committee tools |
| `js/data.js` | Sample content |
| `js/i18n.js` | Interface text in English, Bengali and Hindi |
| `js/art.js` | Illustrations and logo mark |
| `sw.js`, `manifest.webmanifest` | Phone install and offline support |
| `brand/` | Logo as SVG and PNG, with the script that builds it |
| `docs/font-options.html` | Font comparison used to choose the typefaces |

## Design

- **Colours** come from the logo: crimson `#a31d25`, saffron `#f27925`, flame `#c9252a` and cream `#fff7e7`.
- **Fonts** are Noto Serif Display, Bengali and Devanagari for headings, with Noto Sans for text. All are free Google Fonts.

## Before a real launch

This demo has no server. A live version would need:

- Real sign-in, with the `admin` and `resident` demo logins removed. Anyone can read them in the page code.
- A database for members, complaints, events and payments.
- Email, WhatsApp and push notification services.
- Real content and contact numbers, checked by the committee.
