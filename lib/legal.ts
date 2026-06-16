// Hosted legal pages, linked from the paywall and Settings. Served from the
// GitHub Pages site in site/ (deployed by .github/workflows/pages.yml). These
// must resolve before App Store submission — Apple rejects subscription apps
// that link to non-existent legal pages.
export const TERMS_URL = 'https://lampkecode.github.io/kidnutri/terms.html'
export const PRIVACY_URL = 'https://lampkecode.github.io/kidnutri/privacy.html'

// Where in-app "Contact support" emails go. With no backend, this is the only
// support channel — a dedicated Gmail read by the developer.
export const SUPPORT_EMAIL = 'growwell.app.help@gmail.com'
