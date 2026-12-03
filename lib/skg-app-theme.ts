/**
 * SKG Mobile App light theme tokens — must match
 * `sai-ki-gadi-app/constants/theme.ts` → AppColors.light.
 * Used by Admin Visual Preview + Theme Color Manager.
 * Do not substitute Admin Panel branding colors here.
 */

export const SKG_APP_THEME_DEFAULTS = {
  primary: "#0F4C81",
  primaryHover: "#0B3B63",
  accent: "#FFB800",
  background: "#F7F9FC",
  surface: "#FFFFFF",
  textPrimary: "#1F2937",
  textSecondary: "#6B7280",
  success: "#16A34A",
  error: "#DC2626",
  statusBar: "#0F4C81",
  pageBackground: "#FFFFFF",
  heroBackground: "#0F4C81",
  heroText: "#FFFFFF",
  heroSubtext: "#DCE8F3",
  cardBackground: "#FFFFFF",
  cardBorder: "#E5E7EB",
  textMuted: "#6B7280",
  inputBackground: "#FFFFFF",
  inputBorder: "#D1D5DB",
  primaryButton: "#0F4C81",
  primaryButtonText: "#FFFFFF",
  secondaryButton: "#F7F9FC",
  secondaryButtonText: "#0F4C81",
  panelBackground: "#FFFFFF",
  panelBorder: "#E5E7EB",
  shadow: "#0B3B63",
  /** Tab bar surface (matches floating tab pill white). */
  tabBarBackground: "#FFFFFF",
  tabBarBorder: "#E2E8F0",
  tabSelected: "#0F172A",
  tabUnselected: "#64748B",
} as const;

export type SkgThemeTokenKey = keyof typeof SKG_APP_THEME_DEFAULTS;

export type SkgThemeTokenDef = {
  tokenKey: SkgThemeTokenKey;
  label: string;
  description: string;
  category: string;
  sortOrder: number;
};

/** Explicitly editable theme properties (not arbitrary CSS). */
export const SKG_THEME_TOKEN_CATALOG: readonly SkgThemeTokenDef[] = [
  {
    tokenKey: "primary",
    label: "Primary / accent brand",
    description: "Main brand blue used for icons and accents",
    category: "Brand",
    sortOrder: 10,
  },
  {
    tokenKey: "primaryHover",
    label: "Primary pressed",
    description: "Darker primary for pressed states",
    category: "Brand",
    sortOrder: 20,
  },
  {
    tokenKey: "accent",
    label: "Highlight accent",
    description: "Gold accent used for highlights",
    category: "Brand",
    sortOrder: 30,
  },
  {
    tokenKey: "pageBackground",
    label: "Screen background",
    description: "Main screen fill behind content",
    category: "Surfaces",
    sortOrder: 40,
  },
  {
    tokenKey: "background",
    label: "App background",
    description: "Secondary page wash / soft background",
    category: "Surfaces",
    sortOrder: 50,
  },
  {
    tokenKey: "surface",
    label: "Surface",
    description: "Elevated surface / sheets",
    category: "Surfaces",
    sortOrder: 60,
  },
  {
    tokenKey: "cardBackground",
    label: "Card background",
    description: "Quick link and content cards",
    category: "Surfaces",
    sortOrder: 70,
  },
  {
    tokenKey: "cardBorder",
    label: "Card border",
    description: "Card outline color",
    category: "Surfaces",
    sortOrder: 80,
  },
  {
    tokenKey: "panelBackground",
    label: "Panel background",
    description: "Popup / panel fill",
    category: "Surfaces",
    sortOrder: 90,
  },
  {
    tokenKey: "panelBorder",
    label: "Panel border",
    description: "Popup / panel border",
    category: "Surfaces",
    sortOrder: 100,
  },
  {
    tokenKey: "heroBackground",
    label: "Header background",
    description: "Home header / hero bar",
    category: "Header",
    sortOrder: 110,
  },
  {
    tokenKey: "heroText",
    label: "Header text",
    description: "Title text on header",
    category: "Header",
    sortOrder: 120,
  },
  {
    tokenKey: "heroSubtext",
    label: "Header subtext",
    description: "Secondary text on header",
    category: "Header",
    sortOrder: 130,
  },
  {
    tokenKey: "statusBar",
    label: "Status bar",
    description: "System status bar tint",
    category: "Header",
    sortOrder: 140,
  },
  {
    tokenKey: "textPrimary",
    label: "Heading / body text",
    description: "Primary readable text",
    category: "Text",
    sortOrder: 150,
  },
  {
    tokenKey: "textSecondary",
    label: "Secondary text",
    description: "Supporting labels and captions",
    category: "Text",
    sortOrder: 160,
  },
  {
    tokenKey: "textMuted",
    label: "Muted text",
    description: "Low-emphasis text",
    category: "Text",
    sortOrder: 170,
  },
  {
    tokenKey: "primaryButton",
    label: "Primary button background",
    description: "Filled primary action buttons",
    category: "Buttons",
    sortOrder: 180,
  },
  {
    tokenKey: "primaryButtonText",
    label: "Primary button text",
    description: "Label on primary buttons",
    category: "Buttons",
    sortOrder: 190,
  },
  {
    tokenKey: "secondaryButton",
    label: "Secondary button background",
    description: "Secondary / skip style buttons",
    category: "Buttons",
    sortOrder: 200,
  },
  {
    tokenKey: "secondaryButtonText",
    label: "Secondary button text",
    description: "Label on secondary buttons",
    category: "Buttons",
    sortOrder: 210,
  },
  {
    tokenKey: "inputBorder",
    label: "Input border",
    description: "Text field outline",
    category: "Inputs",
    sortOrder: 220,
  },
  {
    tokenKey: "inputBackground",
    label: "Input background",
    description: "Text field fill",
    category: "Inputs",
    sortOrder: 230,
  },
  {
    tokenKey: "tabBarBackground",
    label: "Tab bar background",
    description: "Bottom navigation surface",
    category: "Navigation",
    sortOrder: 240,
  },
  {
    tokenKey: "tabBarBorder",
    label: "Tab bar border",
    description: "Bottom navigation outline",
    category: "Navigation",
    sortOrder: 250,
  },
  {
    tokenKey: "tabSelected",
    label: "Selected tab color",
    description: "Active bottom tab label/icon",
    category: "Navigation",
    sortOrder: 260,
  },
  {
    tokenKey: "tabUnselected",
    label: "Unselected tab color",
    description: "Inactive bottom tab label/icon",
    category: "Navigation",
    sortOrder: 270,
  },
  {
    tokenKey: "shadow",
    label: "Shadow tint",
    description: "Elevation shadow color",
    category: "Effects",
    sortOrder: 280,
  },
  {
    tokenKey: "success",
    label: "Success",
    description: "Success / positive feedback",
    category: "Feedback",
    sortOrder: 290,
  },
  {
    tokenKey: "error",
    label: "Error",
    description: "Error / destructive feedback",
    category: "Feedback",
    sortOrder: 300,
  },
] as const;

export type SkgThemeElementDef = {
  id: string;
  label: string;
  description: string;
  /** Theme tokens shown when this visual region is selected. */
  colorTokens: readonly SkgThemeTokenKey[];
  /** Related text keys shown alongside (optional). */
  textKeys?: readonly string[];
  previewPane: "main" | "language" | "rating" | "verification" | "other";
};

/** Clickable visual regions in the Home preview. */
export const SKG_THEME_ELEMENTS: readonly SkgThemeElementDef[] = [
  {
    id: "screen.background",
    label: "Screen background",
    description: "Overall Home screen fill",
    colorTokens: ["pageBackground", "background"],
    previewPane: "main",
  },
  {
    id: "header",
    label: "Home header",
    description: "Top header bar and title area",
    colorTokens: ["heroBackground", "heroText", "heroSubtext", "statusBar"],
    textKeys: ["home.title", "home.profile"],
    previewPane: "main",
  },
  {
    id: "quick.card",
    label: "Quick link card",
    description: "Quick Links cards and icons",
    colorTokens: ["cardBackground", "cardBorder", "textPrimary", "primary"],
    textKeys: ["home.quickLinks", "home.quickRequirement"],
    previewPane: "main",
  },
  {
    id: "tab.bar",
    label: "Bottom navigation",
    description: "Floating tab bar colors",
    colorTokens: [
      "tabBarBackground",
      "tabBarBorder",
      "tabSelected",
      "tabUnselected",
      "shadow",
    ],
    textKeys: ["tabs.home"],
    previewPane: "main",
  },
  {
    id: "button.primary",
    label: "Primary button",
    description: "Filled primary actions (Submit, Share, Go)",
    colorTokens: ["primaryButton", "primaryButtonText"],
    textKeys: ["home.rating.submit", "luckyDraw.share"],
    previewPane: "rating",
  },
  {
    id: "button.secondary",
    label: "Secondary button",
    description: "Secondary / skip style actions",
    colorTokens: ["secondaryButton", "secondaryButtonText"],
    textKeys: ["home.rating.skip"],
    previewPane: "rating",
  },
  {
    id: "popup.panel",
    label: "Popup panel",
    description: "Language / rating popup surface",
    colorTokens: [
      "panelBackground",
      "panelBorder",
      "textPrimary",
      "textSecondary",
    ],
    textKeys: ["home.chooseLanguage"],
    previewPane: "language",
  },
  {
    id: "input.field",
    label: "Input field",
    description: "Text input fill and border",
    colorTokens: ["inputBackground", "inputBorder", "textMuted"],
    textKeys: ["home.rating.notePlaceholder"],
    previewPane: "rating",
  },
];

export function elementForTextKey(textKey: string): SkgThemeElementDef | null {
  for (const el of SKG_THEME_ELEMENTS) {
    if (el.textKeys?.includes(textKey)) return el;
  }
  return null;
}

const HEX_RE = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/;

export function normalizeThemeHex(
  value: unknown,
): { ok: true; hex: string | null } | { ok: false; error: string } {
  if (value === null || value === undefined || value === "") {
    return { ok: true, hex: null };
  }
  if (typeof value !== "string") {
    return { ok: false, error: "Color must be a HEX string." };
  }
  const cleaned = value.trim();
  if (!HEX_RE.test(cleaned)) {
    return {
      ok: false,
      error: "Color must be HEX like #0F4C81 (3 or 6 digits).",
    };
  }
  let hex = cleaned.toUpperCase();
  if (hex.length === 4) {
    hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return { ok: true, hex };
}

export function isSkgThemeTokenKey(value: string): value is SkgThemeTokenKey {
  return Object.prototype.hasOwnProperty.call(SKG_APP_THEME_DEFAULTS, value);
}

export function resolveThemeMap(
  overrides: Partial<Record<SkgThemeTokenKey, string | null | undefined>>,
): Record<SkgThemeTokenKey, string> {
  const out = { ...SKG_APP_THEME_DEFAULTS } as Record<SkgThemeTokenKey, string>;
  for (const key of Object.keys(SKG_APP_THEME_DEFAULTS) as SkgThemeTokenKey[]) {
    const v = overrides[key];
    if (typeof v === "string" && v.trim()) out[key] = v.trim().toUpperCase();
  }
  return out;
}
