"use client";

import { EditableHotspot } from "@/components/admin/app-text/editable-hotspot";
import {
  SKG_APP_THEME_DEFAULTS,
  type SkgThemeTokenKey,
} from "@/lib/skg-app-theme";

export type HomePreviewPane =
  | "main"
  | "language"
  | "rating"
  | "verification"
  | "other";

export const HOME_PREVIEW_PANES: {
  id: HomePreviewPane;
  label: string;
  hint: string;
}[] = [
  { id: "main", label: "Home", hint: "Header, links, banner, tabs" },
  { id: "language", label: "Language", hint: "Language selection popup" },
  { id: "rating", label: "Rating", hint: "Trip rating popup" },
  {
    id: "verification",
    label: "Verification",
    hint: "Banner states + reminder",
  },
  { id: "other", label: "Other", hint: "Share, errors, a11y labels" },
];

/** Every catalog key must appear in at least one pane (coverage check / docs). */
export const HOME_PREVIEW_KEY_COVERAGE: Record<HomePreviewPane, string[]> = {
  main: [
    "home.title",
    "home.profile",
    "announcements.videoUnavailable",
    "home.quickLinks",
    "home.quickRequirement",
    "home.quickLuckyDraw",
    "home.quickGold",
    "home.quickDrivers",
    "home.quickSuvidha",
    "home.checkReview",
    "floatingTab.actionNeededEyebrow",
    "floatingTab.accountNotVerifiedTitle",
    "tabs.home",
    "tabs.requirements",
    "tabs.cabAvail",
    "tabs.drivers",
  ],
  language: [
    "home.chooseLanguage",
    "home.chooseLanguageSubtitle",
    "home.langEnglish",
    "home.langHindi",
    "home.langGujarati",
    "home.langMarathi",
    "home.langKannada",
  ],
  rating: [
    "home.rating.badge",
    "home.rating.question",
    "home.rating.tapToRate",
    "home.rating.poor",
    "home.rating.fair",
    "home.rating.good",
    "home.rating.veryGood",
    "home.rating.excellent",
    "home.rating.notePlaceholder",
    "home.rating.skip",
    "home.rating.submit",
    "home.rating.submitting",
    "home.rating.feedbackNote",
    "home.rating.thankYouTitle",
    "home.rating.thankYouBody",
    "home.rating.somethingWentWrong",
  ],
  verification: [
    "floatingTab.unverifiedBannerA11y",
    "floatingTab.pendingBannerA11y",
    "floatingTab.rejectedBannerA11y",
    "floatingTab.verifyRejectedEyebrow",
    "floatingTab.actionNeededEyebrow",
    "floatingTab.verificationInProgressEyebrow",
    "floatingTab.verifyRejectedTitle",
    "floatingTab.verifyRejectedReasonLabel",
    "floatingTab.resubmitDocuments",
    "floatingTab.accountNotVerifiedTitle",
    "floatingTab.documentsAwaitingApprovalTitle",
    "verificationReminder.title",
    "verificationReminder.lead",
    "verificationReminder.checking",
    "verificationReminder.nextLabel",
    "verificationReminder.nextBody",
    "verificationReminder.nextSupport",
    "verificationReminder.stepLabel",
    "verificationReminder.stepBody",
    "verificationReminder.goToVerification",
  ],
  other: [
    "home.refreshing",
    "luckyDraw.share",
    "common.error",
    "home.shareError",
    "floatingTab.unverifiedBannerA11y",
    "floatingTab.pendingBannerA11y",
    "floatingTab.rejectedBannerA11y",
  ],
};

type ThemeMap = Record<SkgThemeTokenKey, string>;

type Props = {
  pane: HomePreviewPane;
  selectedKey: string | null;
  selectedElementId: string | null;
  matchKeys: Set<string>;
  theme: ThemeMap;
  getText: (textKey: string) => string;
  onSelectText: (textKey: string) => void;
  onSelectElement: (elementId: string) => void;
};

function ColorRegion({
  elementId,
  selected,
  onSelect,
  className,
  style,
  title,
  children,
}: {
  elementId: string;
  selected: boolean;
  onSelect: (id: string) => void;
  className?: string;
  style?: React.CSSProperties;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      title={`${title} — click to edit colors`}
      data-theme-element={elementId}
      onClick={(e) => {
        // Ignore clicks that originated on nested text hotspots.
        const target = e.target as HTMLElement | null;
        if (target?.closest?.("[data-app-text-key]")) return;
        e.stopPropagation();
        onSelect(elementId);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(elementId);
        }
      }}
      className={[
        "relative block w-full cursor-pointer text-left transition",
        selected
          ? "ring-2 ring-[#0F4C81] ring-offset-2"
          : "hover:ring-2 hover:ring-[#0F4C81]/40",
        className || "",
      ].join(" ")}
      style={style}
    >
      {children}
      {selected ? (
        <span className="pointer-events-none absolute -top-2 left-2 z-10 rounded-full bg-[#0F4C81] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow">
          Colors
        </span>
      ) : null}
    </div>
  );
}

function Hot({
  textKey,
  selectedKey,
  matchKeys,
  onSelect,
  getText,
  className,
  multiline,
  style,
}: {
  textKey: string;
  selectedKey: string | null;
  matchKeys: Set<string>;
  onSelect: (textKey: string) => void;
  getText: (textKey: string) => string;
  className?: string;
  multiline?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <EditableHotspot
      textKey={textKey}
      selected={selectedKey === textKey}
      matched={matchKeys.has(textKey)}
      onSelect={onSelect}
      className={className}
      multiline={multiline}
    >
      <span style={style}>{getText(textKey) || "—"}</span>
    </EditableHotspot>
  );
}

export function HomeScreenVisualPreview({
  pane,
  selectedKey,
  selectedElementId,
  matchKeys,
  theme,
  getText,
  onSelectText,
  onSelectElement,
}: Props) {
  const colors = theme ?? SKG_APP_THEME_DEFAULTS;

  return (
    <div className="mx-auto w-full max-w-[340px]">
      <div
        className="relative overflow-hidden rounded-[2rem] border-[10px] border-slate-800 shadow-2xl"
        style={{ backgroundColor: colors.pageBackground }}
      >
        <div className="absolute left-1/2 top-1.5 z-20 h-4 w-24 -translate-x-1/2 rounded-full bg-slate-800" />
        <div className="min-h-[640px] pt-5">
          {pane === "main" ? (
            <MainPane
              selectedKey={selectedKey}
              selectedElementId={selectedElementId}
              matchKeys={matchKeys}
              theme={colors}
              getText={getText}
              onSelectText={onSelectText}
              onSelectElement={onSelectElement}
            />
          ) : null}
          {pane === "language" ? (
            <LanguagePane
              selectedKey={selectedKey}
              selectedElementId={selectedElementId}
              matchKeys={matchKeys}
              theme={colors}
              getText={getText}
              onSelectText={onSelectText}
              onSelectElement={onSelectElement}
            />
          ) : null}
          {pane === "rating" ? (
            <RatingPane
              selectedKey={selectedKey}
              selectedElementId={selectedElementId}
              matchKeys={matchKeys}
              theme={colors}
              getText={getText}
              onSelectText={onSelectText}
              onSelectElement={onSelectElement}
            />
          ) : null}
          {pane === "verification" ? (
            <VerificationPane
              selectedKey={selectedKey}
              selectedElementId={selectedElementId}
              matchKeys={matchKeys}
              theme={colors}
              getText={getText}
              onSelectText={onSelectText}
              onSelectElement={onSelectElement}
            />
          ) : null}
          {pane === "other" ? (
            <OtherPane
              selectedKey={selectedKey}
              selectedElementId={selectedElementId}
              matchKeys={matchKeys}
              theme={colors}
              getText={getText}
              onSelectText={onSelectText}
              onSelectElement={onSelectElement}
            />
          ) : null}
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-slate-500">
        Uses SKG Mobile App colors (blue theme). Click text to edit wording;
        click a framed region to edit colors. Not a live app screenshot.
      </p>
    </div>
  );
}

type PaneProps = Omit<Props, "pane">;

function MainPane({
  selectedKey,
  selectedElementId,
  matchKeys,
  theme,
  getText,
  onSelectText,
  onSelectElement,
}: PaneProps) {
  const quick = [
    "home.quickRequirement",
    "home.quickLuckyDraw",
    "home.quickGold",
    "home.quickDrivers",
    "home.quickSuvidha",
    "home.checkReview",
  ] as const;

  return (
    <ColorRegion
      elementId="screen.background"
      selected={selectedElementId === "screen.background"}
      onSelect={onSelectElement}
      title="Screen background"
      className="flex min-h-[640px] flex-col rounded-none"
      style={{ backgroundColor: theme.pageBackground }}
    >
      <ColorRegion
        elementId="header"
        selected={selectedElementId === "header"}
        onSelect={onSelectElement}
        title="Home header"
        className="flex items-center justify-between px-4 py-3"
        style={{ backgroundColor: theme.heroBackground }}
      >
        <Hot
          textKey="home.title"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="px-1 text-base font-bold"
          style={{ color: theme.heroText }}
        />
        <div className="flex items-center gap-2">
          <Hot
            textKey="home.profile"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-xs font-semibold"
            style={{ color: theme.heroText }}
          />
          <div
            className="h-8 w-8 rounded-full"
            style={{ backgroundColor: "rgba(255,255,255,0.25)" }}
            aria-hidden
          />
        </div>
      </ColorRegion>

      <div className="mx-3 mt-3 overflow-hidden rounded-2xl bg-slate-900">
        <div className="flex h-36 flex-col items-center justify-center gap-2 px-4 text-center">
          <span className="text-[10px] uppercase tracking-wide text-slate-400">
            Slider / video area (sample)
          </span>
          <Hot
            textKey="announcements.videoUnavailable"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-2 py-1 text-sm text-slate-100"
          />
          <span className="text-[10px] text-slate-500">
            Dynamic media URLs are not editable
          </span>
        </div>
      </div>

      <div className="px-4 pt-4">
        <Hot
          textKey="home.quickLinks"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="mb-3 px-1 text-sm font-bold"
          style={{ color: theme.textPrimary }}
        />
        <ColorRegion
          elementId="quick.card"
          selected={selectedElementId === "quick.card"}
          onSelect={onSelectElement}
          title="Quick link cards"
          className="grid grid-cols-3 gap-2 !block"
        >
          <div className="grid grid-cols-3 gap-2">
            {quick.map((key) => (
              <div
                key={key}
                className="flex min-h-[72px] flex-col items-center justify-center rounded-xl p-2 shadow-sm"
                style={{
                  backgroundColor: theme.cardBackground,
                  border: `1px solid ${theme.cardBorder}`,
                }}
              >
                <div
                  className="mb-1 h-6 w-6 rounded-full"
                  style={{ backgroundColor: `${theme.primary}22` }}
                  aria-hidden
                />
                <Hot
                  textKey={key}
                  selectedKey={selectedKey}
                  matchKeys={matchKeys}
                  getText={getText}
                  onSelect={onSelectText}
                  multiline
                  className="px-0.5 text-center text-[11px] font-semibold leading-tight"
                  style={{ color: theme.textPrimary }}
                />
              </div>
            ))}
          </div>
        </ColorRegion>
      </div>

      <div className="mt-auto space-y-2 px-3 pb-3 pt-6">
        <div
          className="rounded-xl px-3 py-2"
          style={{
            backgroundColor: "#fff7ed",
            border: "1px solid #fdba74",
          }}
        >
          <Hot
            textKey="floatingTab.actionNeededEyebrow"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-0.5 text-[10px] font-bold uppercase tracking-wide text-[#c2410c]"
          />
          <Hot
            textKey="floatingTab.accountNotVerifiedTitle"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="mt-0.5 px-0.5 text-xs font-bold text-[#9a3412]"
          />
          <p className="mt-1 text-[10px] text-[#c2410c]/70">
            Sample banner · more states under Verification (fixed attention
            colors)
          </p>
        </div>

        <ColorRegion
          elementId="tab.bar"
          selected={selectedElementId === "tab.bar"}
          onSelect={onSelectElement}
          title="Bottom navigation"
          className="flex justify-between gap-1 rounded-2xl px-2 py-2 shadow-md"
          style={{
            backgroundColor: theme.tabBarBackground,
            border: `1px solid ${theme.tabBarBorder}`,
            boxShadow: `0 12px 24px ${theme.shadow}22`,
          }}
        >
          {(
            [
              ["tabs.home", "H", true],
              ["tabs.requirements", "R", false],
              ["tabs.cabAvail", "C", false],
              ["tabs.drivers", "D", false],
            ] as const
          ).map(([key, mark, active]) => (
            <div
              key={key}
              className="flex flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1"
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                style={{
                  backgroundColor: active
                    ? `${theme.primary}18`
                    : theme.background,
                  color: active ? theme.tabSelected : theme.tabUnselected,
                }}
                aria-hidden
              >
                {mark}
              </span>
              <Hot
                textKey={key}
                selectedKey={selectedKey}
                matchKeys={matchKeys}
                getText={getText}
                onSelect={onSelectText}
                className="px-0.5 text-[10px] font-semibold"
                style={{
                  color: active ? theme.tabSelected : theme.tabUnselected,
                }}
              />
            </div>
          ))}
        </ColorRegion>
      </div>
    </ColorRegion>
  );
}

function LanguagePane({
  selectedKey,
  selectedElementId,
  matchKeys,
  theme,
  getText,
  onSelectText,
  onSelectElement,
}: PaneProps) {
  const langs = [
    "home.langEnglish",
    "home.langHindi",
    "home.langGujarati",
    "home.langMarathi",
    "home.langKannada",
  ] as const;

  return (
    <div
      className="flex min-h-[640px] items-center justify-center p-4"
      style={{ backgroundColor: "rgba(15, 76, 129, 0.35)" }}
    >
      <ColorRegion
        elementId="popup.panel"
        selected={selectedElementId === "popup.panel"}
        onSelect={onSelectElement}
        title="Popup panel"
        className="w-full rounded-2xl p-4 shadow-xl"
        style={{
          backgroundColor: theme.panelBackground,
          border: `1px solid ${theme.panelBorder}`,
        }}
      >
        <Hot
          textKey="home.chooseLanguage"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="px-1 text-base font-bold"
          style={{ color: theme.textPrimary }}
        />
        <Hot
          textKey="home.chooseLanguageSubtitle"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          multiline
          className="mt-1 px-1 text-xs"
          style={{ color: theme.textSecondary }}
        />
        <div className="mt-4 space-y-2">
          {langs.map((key) => (
            <div
              key={key}
              className="rounded-xl px-3 py-2.5"
              style={{
                backgroundColor: theme.background,
                border: `1px solid ${theme.cardBorder}`,
              }}
            >
              <Hot
                textKey={key}
                selectedKey={selectedKey}
                matchKeys={matchKeys}
                getText={getText}
                onSelect={onSelectText}
                className="w-full px-1 text-sm font-semibold"
                style={{ color: theme.textPrimary }}
              />
            </div>
          ))}
        </div>
      </ColorRegion>
    </div>
  );
}

function RatingPane({
  selectedKey,
  selectedElementId,
  matchKeys,
  theme,
  getText,
  onSelectText,
  onSelectElement,
}: PaneProps) {
  const scale = [
    "home.rating.poor",
    "home.rating.fair",
    "home.rating.good",
    "home.rating.veryGood",
    "home.rating.excellent",
  ] as const;

  return (
    <div
      className="flex min-h-[640px] items-start justify-center p-3 pt-8"
      style={{ backgroundColor: "rgba(15, 76, 129, 0.35)" }}
    >
      <div
        className="w-full space-y-3 rounded-2xl p-4 shadow-xl"
        style={{
          backgroundColor: theme.panelBackground,
          border: `1px solid ${theme.panelBorder}`,
        }}
      >
        <div
          className="inline-flex rounded-full px-2 py-1"
          style={{
            backgroundColor: `${theme.accent}22`,
            border: `1px solid ${theme.accent}`,
          }}
        >
          <Hot
            textKey="home.rating.badge"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-[11px] font-bold"
            style={{ color: theme.textPrimary }}
          />
        </div>
        <div
          className="rounded-xl p-3 text-center"
          style={{ backgroundColor: theme.background }}
        >
          <p
            className="text-[10px] uppercase tracking-wide"
            style={{ color: theme.textMuted }}
          >
            Sample driver (not editable)
          </p>
          <p
            className="text-sm font-bold"
            style={{ color: theme.textPrimary }}
          >
            Ramesh Patel
          </p>
          <p className="text-xs" style={{ color: theme.textSecondary }}>
            Ahmedabad → Surat · Sedan
          </p>
        </div>
        <Hot
          textKey="home.rating.question"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="px-1 text-center text-sm font-bold"
          style={{ color: theme.textPrimary }}
        />
        <div
          className="flex justify-center gap-1"
          style={{ color: theme.accent }}
          aria-hidden
        >
          {"★★★★☆".split("").map((s, i) => (
            <span key={i} className="text-lg">
              {s}
            </span>
          ))}
        </div>
        <Hot
          textKey="home.rating.tapToRate"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="mx-auto block px-1 text-center text-xs"
          style={{ color: theme.textSecondary }}
        />
        <div className="flex flex-wrap justify-center gap-1">
          {scale.map((key) => (
            <Hot
              key={key}
              textKey={key}
              selectedKey={selectedKey}
              matchKeys={matchKeys}
              getText={getText}
              onSelect={onSelectText}
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: theme.background,
                color: theme.textPrimary,
              }}
            />
          ))}
        </div>
        <ColorRegion
          elementId="input.field"
          selected={selectedElementId === "input.field"}
          onSelect={onSelectElement}
          title="Input field"
          className="rounded-xl px-3 py-2"
          style={{
            backgroundColor: theme.inputBackground,
            border: `1px dashed ${theme.inputBorder}`,
          }}
        >
          <Hot
            textKey="home.rating.notePlaceholder"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-xs"
            style={{ color: theme.textMuted }}
          />
        </ColorRegion>
        <div className="flex gap-2">
          <ColorRegion
            elementId="button.secondary"
            selected={selectedElementId === "button.secondary"}
            onSelect={onSelectElement}
            title="Secondary button"
            className="flex-1 rounded-xl px-2 py-2 text-center"
            style={{ backgroundColor: theme.secondaryButton }}
          >
            <Hot
              textKey="home.rating.skip"
              selectedKey={selectedKey}
              matchKeys={matchKeys}
              getText={getText}
              onSelect={onSelectText}
              className="w-full px-1 text-center text-xs font-semibold"
              style={{ color: theme.secondaryButtonText }}
            />
          </ColorRegion>
          <ColorRegion
            elementId="button.primary"
            selected={selectedElementId === "button.primary"}
            onSelect={onSelectElement}
            title="Primary button"
            className="flex-1 rounded-xl px-2 py-2 text-center"
            style={{ backgroundColor: theme.primaryButton }}
          >
            <Hot
              textKey="home.rating.submit"
              selectedKey={selectedKey}
              matchKeys={matchKeys}
              getText={getText}
              onSelect={onSelectText}
              className="w-full px-1 text-center text-xs font-semibold"
              style={{ color: theme.primaryButtonText }}
            />
          </ColorRegion>
        </div>
        <Hot
          textKey="home.rating.submitting"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="block px-1 text-center text-[11px]"
          style={{ color: theme.textSecondary }}
        />
        <Hot
          textKey="home.rating.feedbackNote"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          multiline
          className="px-1 text-center text-[11px]"
          style={{ color: theme.textSecondary }}
        />
        <div
          className="rounded-xl p-3"
          style={{
            backgroundColor: `${theme.success}15`,
            border: `1px solid ${theme.success}`,
          }}
        >
          <p
            className="mb-1 text-[10px] font-bold uppercase"
            style={{ color: theme.success }}
          >
            Thank-you message
          </p>
          <Hot
            textKey="home.rating.thankYouTitle"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-sm font-bold"
            style={{ color: theme.textPrimary }}
          />
          <Hot
            textKey="home.rating.thankYouBody"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            multiline
            className="mt-1 px-1 text-xs"
            style={{ color: theme.textSecondary }}
          />
        </div>
        <div
          className="rounded-xl p-3"
          style={{
            backgroundColor: `${theme.error}12`,
            border: `1px solid ${theme.error}`,
          }}
        >
          <p
            className="mb-1 text-[10px] font-bold uppercase"
            style={{ color: theme.error }}
          >
            Error message
          </p>
          <Hot
            textKey="home.rating.somethingWentWrong"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-xs font-semibold"
            style={{ color: theme.error }}
          />
        </div>
      </div>
    </div>
  );
}

function VerificationPane({
  selectedKey,
  matchKeys,
  theme,
  getText,
  onSelectText,
}: PaneProps) {
  return (
    <div
      className="min-h-[640px] space-y-3 p-3 pt-4"
      style={{ backgroundColor: theme.pageBackground }}
    >
      <p
        className="text-[10px] font-bold uppercase tracking-wide"
        style={{ color: theme.textMuted }}
      >
        Banner · Action needed
      </p>
      <div
        className="rounded-xl px-3 py-2"
        style={{ backgroundColor: "#fff7ed", border: "1px solid #fdba74" }}
      >
        <Hot
          textKey="floatingTab.actionNeededEyebrow"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="px-0.5 text-[10px] font-bold uppercase text-[#c2410c]"
        />
        <Hot
          textKey="floatingTab.accountNotVerifiedTitle"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="mt-0.5 px-0.5 text-xs font-bold text-[#9a3412]"
        />
      </div>

      <p
        className="text-[10px] font-bold uppercase tracking-wide"
        style={{ color: theme.textMuted }}
      >
        Banner · In progress
      </p>
      <div
        className="rounded-xl px-3 py-2"
        style={{ backgroundColor: "#fff7ed", border: "1px solid #fdba74" }}
      >
        <Hot
          textKey="floatingTab.verificationInProgressEyebrow"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="px-0.5 text-[10px] font-bold uppercase text-[#c2410c]"
        />
        <Hot
          textKey="floatingTab.documentsAwaitingApprovalTitle"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="mt-0.5 px-0.5 text-xs font-bold text-[#9a3412]"
        />
      </div>

      <p
        className="text-[10px] font-bold uppercase tracking-wide"
        style={{ color: theme.textMuted }}
      >
        Banner · Rejected
      </p>
      <div
        className="rounded-xl px-3 py-2"
        style={{ backgroundColor: "#fff1f2", border: "1px solid #fb7185" }}
      >
        <Hot
          textKey="floatingTab.verifyRejectedEyebrow"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="px-0.5 text-[10px] font-bold uppercase text-[#be123c]"
        />
        <Hot
          textKey="floatingTab.verifyRejectedTitle"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="mt-0.5 px-0.5 text-xs font-bold text-[#9f1239]"
        />
        <div className="mt-1 text-xs text-[#9f1239]">
          <Hot
            textKey="floatingTab.verifyRejectedReasonLabel"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="inline px-0.5 font-semibold"
          />
          <span className="opacity-70">: Sample reason (not editable)</span>
        </div>
        <div className="mt-2 inline-flex rounded-full bg-[#be123c] px-2 py-1">
          <Hot
            textKey="floatingTab.resubmitDocuments"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-[11px] font-semibold text-white"
          />
        </div>
      </div>

      <p
        className="pt-2 text-[10px] font-bold uppercase tracking-wide"
        style={{ color: theme.textMuted }}
      >
        Reminder popup
      </p>
      <div
        className="rounded-2xl p-4 shadow-lg"
        style={{
          backgroundColor: theme.panelBackground,
          border: `1px solid ${theme.panelBorder}`,
        }}
      >
        <Hot
          textKey="verificationReminder.title"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="px-1 text-sm font-bold"
          style={{ color: theme.textPrimary }}
        />
        <Hot
          textKey="verificationReminder.lead"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          multiline
          className="mt-1 px-1 text-xs"
          style={{ color: theme.textSecondary }}
        />
        <Hot
          textKey="verificationReminder.checking"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="mt-2 block px-1 text-xs"
          style={{ color: theme.textMuted }}
        />
        <div
          className="mt-3 space-y-1 rounded-xl p-3"
          style={{ backgroundColor: theme.background }}
        >
          <Hot
            textKey="verificationReminder.nextLabel"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-[11px] font-bold uppercase"
            style={{ color: theme.textMuted }}
          />
          <Hot
            textKey="verificationReminder.nextBody"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            multiline
            className="px-1 text-xs"
            style={{ color: theme.textPrimary }}
          />
          <Hot
            textKey="verificationReminder.nextSupport"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            multiline
            className="px-1 text-xs"
            style={{ color: theme.textSecondary }}
          />
        </div>
        <div
          className="mt-2 space-y-1 rounded-xl p-3"
          style={{ backgroundColor: theme.background }}
        >
          <Hot
            textKey="verificationReminder.stepLabel"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-[11px] font-bold uppercase"
            style={{ color: theme.textMuted }}
          />
          <Hot
            textKey="verificationReminder.stepBody"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            multiline
            className="px-1 text-xs"
            style={{ color: theme.textPrimary }}
          />
        </div>
        <div
          className="mt-3 rounded-xl px-3 py-2 text-center"
          style={{ backgroundColor: theme.primaryButton }}
        >
          <Hot
            textKey="verificationReminder.goToVerification"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-xs font-semibold"
            style={{ color: theme.primaryButtonText }}
          />
        </div>
      </div>
    </div>
  );
}

function OtherPane({
  selectedKey,
  selectedElementId,
  matchKeys,
  theme,
  getText,
  onSelectText,
  onSelectElement,
}: PaneProps) {
  const a11y = [
    "floatingTab.unverifiedBannerA11y",
    "floatingTab.pendingBannerA11y",
    "floatingTab.rejectedBannerA11y",
  ] as const;

  return (
    <div
      className="min-h-[640px] space-y-3 p-3 pt-4"
      style={{ backgroundColor: theme.pageBackground }}
    >
      <div
        className="rounded-2xl p-4 shadow"
        style={{
          backgroundColor: theme.panelBackground,
          border: `1px solid ${theme.panelBorder}`,
        }}
      >
        <p
          className="mb-2 text-[10px] font-bold uppercase"
          style={{ color: theme.textMuted }}
        >
          Refresh status
        </p>
        <div
          className="flex flex-col items-center gap-2 rounded-xl py-4"
          style={{ backgroundColor: theme.background }}
        >
          <div
            className="h-6 w-6 animate-pulse rounded-full border-2 border-t-transparent"
            style={{ borderColor: theme.primary }}
          />
          <Hot
            textKey="home.refreshing"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-xs font-bold"
            style={{ color: theme.textPrimary }}
          />
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900 p-4 text-center shadow">
        <p className="mb-2 text-[10px] font-bold uppercase text-slate-400">
          Image share footer
        </p>
        <ColorRegion
          elementId="button.primary"
          selected={selectedElementId === "button.primary"}
          onSelect={onSelectElement}
          title="Primary button"
          className="inline-flex items-center gap-2 rounded-full px-4 py-2"
          style={{ backgroundColor: theme.primaryButton }}
        >
          <Hot
            textKey="luckyDraw.share"
            selectedKey={selectedKey}
            matchKeys={matchKeys}
            getText={getText}
            onSelect={onSelectText}
            className="px-1 text-sm font-semibold"
            style={{ color: theme.primaryButtonText }}
          />
        </ColorRegion>
      </div>

      <div
        className="rounded-2xl p-4"
        style={{
          backgroundColor: `${theme.error}12`,
          border: `1px solid ${theme.error}`,
        }}
      >
        <p
          className="mb-2 text-[10px] font-bold uppercase"
          style={{ color: theme.error }}
        >
          Error alert (static app messages only)
        </p>
        <Hot
          textKey="common.error"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          className="px-1 text-sm font-bold"
          style={{ color: theme.error }}
        />
        <Hot
          textKey="home.shareError"
          selectedKey={selectedKey}
          matchKeys={matchKeys}
          getText={getText}
          onSelect={onSelectText}
          multiline
          className="mt-1 px-1 text-xs"
          style={{ color: theme.textPrimary }}
        />
      </div>

      <div
        className="rounded-2xl p-4 shadow"
        style={{
          backgroundColor: theme.panelBackground,
          border: `1px solid ${theme.panelBorder}`,
        }}
      >
        <p
          className="mb-2 text-[10px] font-bold uppercase"
          style={{ color: theme.textMuted }}
        >
          Accessibility labels (screen readers)
        </p>
        <div className="space-y-2">
          {a11y.map((key) => (
            <div
              key={key}
              className="rounded-lg px-3 py-2"
              style={{
                backgroundColor: theme.background,
                border: `1px dashed ${theme.cardBorder}`,
              }}
            >
              <Hot
                textKey={key}
                selectedKey={selectedKey}
                matchKeys={matchKeys}
                getText={getText}
                onSelect={onSelectText}
                multiline
                className="px-1 text-xs"
                style={{ color: theme.textPrimary }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
