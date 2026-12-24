# Settle backlog: small things to come back to

Each item says where it comes from and which milestone should pick it up.

## From M2 (authentication)

- Hero illustration on the Welcome screen is a gradient placeholder. Export the sofa illustration (Stitch screenshot 1) and use it. (M8 polish)
- `LIVE_CITIES` in `client/src/lib/constants.js` is a hard-coded list. Read live cities from data. (M3, when the localities API exists)
- Form-level errors (taken email, rate limit, no network) show as an inline box. The UI spec wants a Toast. Build a Toast component. (M5 or M8)
- Two browser tabs refreshing at the very same moment can log the user out everywhere (strict reuse detection). Accepted by the TRD; revisit if testers complain.
- The strict 10-per-15-minutes limit applies to register and login only, not refresh or me. If testers on one shared Wi-Fi are blocked, raise `AUTH_RATE_LIMIT_MAX`. (M9 pilot)
- Behind a hosting proxy the server must trust it, or every user looks like one IP address: `app.set('trust proxy', 1)`. (M9)
- Expired and revoked refresh-token rows are never deleted. Add the daily clean-up from the Backend Schema, section 6. (M8)
- helmet's default content security policy needs tuning for Google Fonts and Cloudinary images. (M8)
- Optional: add `eslint-plugin-react` so lint understands JSX usage, then remove the `const Icon = icon` workaround in `WelcomePage.jsx`. Needs your approval (not on the TRD list).
- Optional: the `Screen` placeholder pages (`OnboardingPlaceholderPage`, `DiscoverPlaceholderPage`) are replaced by the real screens in M3 and M5.

## Before real users (launch checklist, from the Implementation Plan)

- A lawyer reviews the Terms and Privacy pages and the data handling.
- Decide how non-binary users work with the gender-preference filters.
- Backups on, error alerts reaching the founder, a way to review reports daily.