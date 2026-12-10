# Shalom Hellas website

A small, fast, mobile-first website for the Shalom Hellas initiative. It's plain HTML, CSS and JavaScript: no build step, no database, nothing to update or patch. It can be hosted free on Cloudflare Pages, Netlify or GitHub Pages.

## How the site stays up to date without editing code

| What | Where it's managed | What the site does |
|---|---|---|
| Events | A public **Google Calendar** | Shows the calendar on the Events page; "Subscribe" buttons add it to visitors' own calendars |
| Tickets and RSVPs | **Eventbrite** | Put each event's Eventbrite link in the Google Calendar event's description. The home page shows it as a "Tickets and RSVP" button |
| Press coverage | A **Google Sheet** (columns: `date, outlet, headline, link`) | Lists articles newest first on the Press page; the 3 newest on the home page |
| Photos | Shared albums (Google Photos, Flickr…) listed in a **Google Sheet** (columns: `date, event, album_link, cover_image`) | Shows a tile per event on the Photos page |
| Newsletter | **Mailchimp** or **Kit** | The signup form sends addresses straight to your list |

Dates in the sheets are written `YYYY-MM-DD` (e.g. `2027-03-14`). Starter files: `press-template.csv` and `photos-template.csv`; import them into Google Sheets (File > Import).

## Files

```
index.html      Home
events.html     Calendar, subscribe buttons, Eventbrite link
photos.html     Photo albums
press.html      Press coverage and media contact
about.html      Why it matters, quote, partners, the Brotherhood, contact
styles.css      All design: brand colors, fonts, layout
site.js         Loads the calendar, press, photos and newsletter form
site-config.js  ← THE ONLY FILE TO EDIT to connect outside tools
assets/         Logo mark, browser-tab icon, phone icons, social profile image
```

## One-time setup

1. **Google Calendar.** Create a calendar called "Shalom Hellas" in Google Calendar. In its settings, tick *Make available to public*. Copy the *Calendar ID* (under *Integrate calendar*) into `calendarId` in `site-config.js`.
2. **Press and Photos sheets.** Create a Google Sheet with two tabs, "Press" and "Photos", using the column headings above. For each tab: *File > Share > Publish to web*, choose the tab and *Comma-separated values (.csv)*, publish, and paste the link into `pressCsvUrl` / `photosCsvUrl`.
3. **Newsletter.** In Mailchimp: *Audience > Signup forms > Embedded form*, find `action="…"` in the code and paste that link into `newsletterActionUrl` (field name `EMAIL`). In Kit: use the form's action link and set `newsletterEmailFieldName` to `email_address`.
4. **Eventbrite and social.** Paste your Eventbrite organizer page into `eventbriteOrganizerUrl` and add social profiles to `social`.
5. **Placeholders.** Search the HTML files for `[` to find the remaining placeholders (contact and press email addresses).

### Upcoming events on the home page (optional)

The home page can list the next three events. This needs a free Google API key:
1. At console.cloud.google.com, create a project and enable the **Google Calendar API**.
2. *Credentials > Create credentials > API key*. Restrict it: *Application restrictions > Websites* (add your domain, e.g. `https://shalomhellas.org/*`) and *API restrictions > Google Calendar API*.
3. Paste it into `googleApiKey`. Without it, the home page simply links to the full calendar.

## Publishing (free) on Cloudflare Pages

1. Put these files in a GitHub repository (or use Cloudflare's *Upload assets* option for a zip).
2. In the Cloudflare dashboard: *Workers & Pages > Create > Pages > Connect to Git*, choose the repository. Build command: *none*. Output directory: `/`.
3. Every change saved to GitHub republishes the site automatically within a minute or two.

**Custom domain:** buy `shalomhellas.org` (and `.com` if you like) at Cloudflare Registrar, then in the Pages project open *Custom domains > Set up a domain*. Redirect the `.com` to the `.org` in Cloudflare's *Redirect Rules*.

Netlify and GitHub Pages work the same way: point them at the repository, no build step.

## Making changes with an AI assistant

For new text, sections or pages, open the files in an AI coding tool (Claude, Claude Code, Lovable, Bolt…) and describe the change. Useful things to tell it:
- "Keep the brand: Cinzel for headings only, Source Sans 3 for text, colors from the top of styles.css, Byzantine Gold only on dark blue, Antique Gold only on light backgrounds."
- "Copy the header and footer exactly from index.html" (they are repeated on every page; a change to the menu must be made in all five files).
- "Keep it accessible: real links and buttons, text at least 18px, buttons at least 44px tall, alt text on images, lang="he" / lang="el" on Hebrew and Greek."

Small text fixes can be made directly on github.com: open the file, click the pencil, edit, *Commit changes*.

## Accessibility checklist before launch

- Color contrast passes WCAG AA everywhere (the palette was chosen for this; avoid new colors).
- Every photo cover has alt text (generated from the event name).
- The menu, links, buttons and form work with the keyboard alone (Tab, Enter, Space).
- Test on a phone with text size turned up; nothing should overlap.
