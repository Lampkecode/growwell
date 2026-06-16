// Hosted legal pages, linked from the paywall and Settings. Served from the
// static site in site/, hosted on Netlify. These must resolve before App Store
// submission — Apple rejects subscription apps that link to non-existent pages.
export const TERMS_URL = 'https://growwellnutrition.netlify.app/terms.html'
export const PRIVACY_URL = 'https://growwellnutrition.netlify.app/privacy.html'

// Where in-app "Contact support" emails go. With no backend, this is the only
// support channel — a dedicated Gmail read by the developer.
export const SUPPORT_EMAIL = 'growwell.app.help@gmail.com'
