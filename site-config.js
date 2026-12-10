/*
  SHALOM HELLAS — SITE SETTINGS
  This is the only file you need to edit to connect the site to its outside tools.
  Replace each "" with the real value, save, and the site updates when it is republished.
  Leave a value as "" and that feature shows a friendly placeholder instead.
*/
window.SH_CONFIG = {

  // GOOGLE CALENDAR -----------------------------------------------------------
  // Google Calendar > Settings > (your program calendar) > Integrate calendar > "Calendar ID".
  // The calendar must be set to public ("Make available to public").
  // Looks like: abc123...@group.calendar.google.com
  calendarId: "",

  // Optional: shows the next few events on the home page.
  // A Google Cloud API key with the "Google Calendar API" enabled,
  // restricted to your website's address. See README, "Upcoming events on the home page".
  googleApiKey: "",

  // EVENTBRITE ---------------------------------------------------------------
  // Your Eventbrite organizer page, e.g. https://www.eventbrite.com/o/shalom-hellas-123456
  eventbriteOrganizerUrl: "",

  // PRESS AND PHOTOS (Google Sheets) -----------------------------------------
  // In each Google Sheet: File > Share > Publish to web > choose the tab > "Comma-separated values (.csv)".
  // Paste the link it gives you here. Column layouts are in press-template.csv and photos-template.csv.
  pressCsvUrl: "",
  photosCsvUrl: "",

  // NEWSLETTER ---------------------------------------------------------------
  // Mailchimp: Audience > Signup forms > Embedded form > copy the form's action="..." link.
  //   Use emailFieldName: "EMAIL".
  // Kit (ConvertKit): use the form's action link and emailFieldName: "email_address".
  newsletterActionUrl: "",
  newsletterEmailFieldName: "EMAIL",

  // LINKS --------------------------------------------------------------------
  brotherhoodUrl: "https://www.sephardicbrotherhood.com",
  social: [
    // { name: "Instagram", url: "https://www.instagram.com/..." },
    // { name: "Facebook",  url: "https://www.facebook.com/..." }
  ]
};
