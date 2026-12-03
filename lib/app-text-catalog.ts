/**
 * Home Screen App Text catalog (screen_key = home).
 * Stable keys match existing i18n. Future screens add entries without schema redesign.
 */

export const APP_TEXT_LOCALES = ["en", "hi", "gu", "mr", "kn"] as const;
export type AppTextLocale = (typeof APP_TEXT_LOCALES)[number];

/** Display labels for Admin UI — driven from APP_TEXT_LOCALES, not duplicated lists. */
export const APP_TEXT_LOCALE_LABELS: Record<AppTextLocale, string> = {
  en: "English",
  hi: "Hindi",
  gu: "Gujarati",
  mr: "Marathi",
  kn: "Kannada",
};

export const APP_TEXT_SCREEN_HOME = "home" as const;

/** Screens currently editable in App Text Manager (catalog-backed). */
export const APP_TEXT_ENABLED_SCREENS = [
  {
    key: APP_TEXT_SCREEN_HOME,
    label: "Home Screen",
  },
] as const;

export type AppTextCatalogEntry = {
  screenKey: string;
  sectionKey: string;
  sectionLabel: string;
  textKey: string;
  description: string;
  /** When true, Mobile applies override only while Home tab is focused. */
  homeScopedShared: boolean;
};

export const HOME_APP_TEXT_CATALOG: readonly AppTextCatalogEntry[] = [
  // Header
  { screenKey: "home", sectionKey: "header", sectionLabel: "Header", textKey: "home.title", description: "Home header title", homeScopedShared: false },
  { screenKey: "home", sectionKey: "header", sectionLabel: "Header", textKey: "home.profile", description: "Profile button label", homeScopedShared: false },
  // Quick Links
  { screenKey: "home", sectionKey: "quick_links", sectionLabel: "Quick Links", textKey: "home.quickLinks", description: "Quick links section title", homeScopedShared: false },
  { screenKey: "home", sectionKey: "quick_links", sectionLabel: "Quick Links", textKey: "home.quickRequirement", description: "Requirement quick link", homeScopedShared: false },
  { screenKey: "home", sectionKey: "quick_links", sectionLabel: "Quick Links", textKey: "home.quickLuckyDraw", description: "Lucky Draw quick link", homeScopedShared: false },
  { screenKey: "home", sectionKey: "quick_links", sectionLabel: "Quick Links", textKey: "home.quickGold", description: "Gold Membership quick link", homeScopedShared: false },
  { screenKey: "home", sectionKey: "quick_links", sectionLabel: "Quick Links", textKey: "home.quickDrivers", description: "Drivers quick link", homeScopedShared: false },
  { screenKey: "home", sectionKey: "quick_links", sectionLabel: "Quick Links", textKey: "home.quickSuvidha", description: "Suvidha / services quick link", homeScopedShared: false },
  { screenKey: "home", sectionKey: "quick_links", sectionLabel: "Quick Links", textKey: "home.checkReview", description: "Check review CTA", homeScopedShared: false },
  // Bottom Navigation (shared — Home-scoped)
  { screenKey: "home", sectionKey: "bottom_nav", sectionLabel: "Bottom Navigation", textKey: "tabs.home", description: "Home tab label", homeScopedShared: true },
  { screenKey: "home", sectionKey: "bottom_nav", sectionLabel: "Bottom Navigation", textKey: "tabs.requirements", description: "Requirements tab label", homeScopedShared: true },
  { screenKey: "home", sectionKey: "bottom_nav", sectionLabel: "Bottom Navigation", textKey: "tabs.cabAvail", description: "Cab Availability tab label", homeScopedShared: true },
  { screenKey: "home", sectionKey: "bottom_nav", sectionLabel: "Bottom Navigation", textKey: "tabs.drivers", description: "Drivers tab label", homeScopedShared: true },
  // Language popup
  { screenKey: "home", sectionKey: "language", sectionLabel: "Language Selection Popup", textKey: "home.chooseLanguage", description: "Language picker title", homeScopedShared: false },
  { screenKey: "home", sectionKey: "language", sectionLabel: "Language Selection Popup", textKey: "home.chooseLanguageSubtitle", description: "Language picker subtitle", homeScopedShared: false },
  { screenKey: "home", sectionKey: "language", sectionLabel: "Language Selection Popup", textKey: "home.langEnglish", description: "English option", homeScopedShared: false },
  { screenKey: "home", sectionKey: "language", sectionLabel: "Language Selection Popup", textKey: "home.langHindi", description: "Hindi option", homeScopedShared: false },
  { screenKey: "home", sectionKey: "language", sectionLabel: "Language Selection Popup", textKey: "home.langGujarati", description: "Gujarati option", homeScopedShared: false },
  { screenKey: "home", sectionKey: "language", sectionLabel: "Language Selection Popup", textKey: "home.langMarathi", description: "Marathi option", homeScopedShared: false },
  { screenKey: "home", sectionKey: "language", sectionLabel: "Language Selection Popup", textKey: "home.langKannada", description: "Kannada option", homeScopedShared: false },
  // Refresh / share
  { screenKey: "home", sectionKey: "other", sectionLabel: "Other Messages", textKey: "home.refreshing", description: "Pull-to-refresh status", homeScopedShared: false },
  { screenKey: "home", sectionKey: "other", sectionLabel: "Other Messages", textKey: "luckyDraw.share", description: "Share action (Home winners)", homeScopedShared: true },
  { screenKey: "home", sectionKey: "other", sectionLabel: "Other Messages", textKey: "common.error", description: "Generic error title (Home usage)", homeScopedShared: true },
  { screenKey: "home", sectionKey: "other", sectionLabel: "Other Messages", textKey: "home.shareError", description: "Share failure message", homeScopedShared: false },
  // Video
  { screenKey: "home", sectionKey: "video", sectionLabel: "Video Fallback", textKey: "announcements.videoUnavailable", description: "Slider video unavailable", homeScopedShared: true },
  // Rating
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Popup", textKey: "home.rating.badge", description: "Rating badge", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Popup", textKey: "home.rating.question", description: "Rating question", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Popup", textKey: "home.rating.tapToRate", description: "Tap to rate hint", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Messages", textKey: "home.rating.poor", description: "Poor rating label", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Messages", textKey: "home.rating.fair", description: "Fair rating label", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Messages", textKey: "home.rating.good", description: "Good rating label", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Messages", textKey: "home.rating.veryGood", description: "Very good rating label", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Messages", textKey: "home.rating.excellent", description: "Excellent rating label", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Popup", textKey: "home.rating.notePlaceholder", description: "Feedback placeholder", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Popup", textKey: "home.rating.skip", description: "Skip button", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Popup", textKey: "home.rating.submit", description: "Submit button", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Popup", textKey: "home.rating.submitting", description: "Submitting state", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Popup", textKey: "home.rating.feedbackNote", description: "Feedback note", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Messages", textKey: "home.rating.thankYouTitle", description: "Thank you title", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Messages", textKey: "home.rating.thankYouBody", description: "Thank you body", homeScopedShared: false },
  { screenKey: "home", sectionKey: "rating", sectionLabel: "Rating Messages", textKey: "home.rating.somethingWentWrong", description: "Rating error", homeScopedShared: false },
  // Verification banner a11y + copy
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.unverifiedBannerA11y", description: "Unverified banner a11y", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.pendingBannerA11y", description: "Pending banner a11y", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.rejectedBannerA11y", description: "Rejected banner a11y", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.verifyRejectedEyebrow", description: "Rejected eyebrow", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.actionNeededEyebrow", description: "Action needed eyebrow", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.verificationInProgressEyebrow", description: "In progress eyebrow", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.verifyRejectedTitle", description: "Rejected title", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.verifyRejectedReasonLabel", description: "Rejection reason label", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.resubmitDocuments", description: "Resubmit CTA", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.accountNotVerifiedTitle", description: "Not verified title", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_banner", sectionLabel: "Verification Banner", textKey: "floatingTab.documentsAwaitingApprovalTitle", description: "Awaiting approval title", homeScopedShared: true },
  // Verification reminder
  { screenKey: "home", sectionKey: "verification_reminder", sectionLabel: "Verification Reminder Popup", textKey: "verificationReminder.title", description: "Reminder title", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_reminder", sectionLabel: "Verification Reminder Popup", textKey: "verificationReminder.lead", description: "Reminder lead", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_reminder", sectionLabel: "Verification Reminder Popup", textKey: "verificationReminder.checking", description: "Checking state", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_reminder", sectionLabel: "Verification Reminder Popup", textKey: "verificationReminder.nextLabel", description: "Next label", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_reminder", sectionLabel: "Verification Reminder Popup", textKey: "verificationReminder.nextBody", description: "Next body", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_reminder", sectionLabel: "Verification Reminder Popup", textKey: "verificationReminder.nextSupport", description: "Next support", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_reminder", sectionLabel: "Verification Reminder Popup", textKey: "verificationReminder.stepLabel", description: "Step label", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_reminder", sectionLabel: "Verification Reminder Popup", textKey: "verificationReminder.stepBody", description: "Step body", homeScopedShared: true },
  { screenKey: "home", sectionKey: "verification_reminder", sectionLabel: "Verification Reminder Popup", textKey: "verificationReminder.goToVerification", description: "Go to verification CTA", homeScopedShared: true },
] as const;

export const HOME_SCOPED_SHARED_KEYS = new Set(
  HOME_APP_TEXT_CATALOG.filter((e) => e.homeScopedShared).map((e) => e.textKey),
);

export const HOME_APP_TEXT_KEYS = HOME_APP_TEXT_CATALOG.map((e) => e.textKey);
