import {
  normalizeThemeHex,
  SKG_APP_THEME_DEFAULTS,
  SKG_THEME_TOKEN_CATALOG,
  type SkgThemeTokenKey,
} from "@/lib/skg-app-theme";

export {
  elementForTextKey,
  normalizeThemeHex,
  resolveThemeMap,
  SKG_APP_THEME_DEFAULTS,
  SKG_THEME_ELEMENTS,
  SKG_THEME_TOKEN_CATALOG,
  type SkgThemeElementDef,
  type SkgThemeTokenKey,
} from "@/lib/skg-app-theme";

export type AppThemeValueRow = {
  id: string;
  token_id: string;
  draft_hex: string | null;
  published_hex: string | null;
  draft_updated_at: string | null;
  draft_updated_by: string | null;
  published_at: string | null;
  published_by: string | null;
  updated_at: string | null;
};

export type AppThemeTokenRow = {
  id: string;
  token_key: string;
  label: string;
  description: string | null;
  category: string;
  default_hex: string;
  sort_order: number;
};

export type AppThemeAdminRow = AppThemeTokenRow & {
  value: AppThemeValueRow | null;
  status: "missing" | "draft" | "published" | "draft_ahead";
  effective_hex: string;
};

export function computeThemeStatus(
  value: AppThemeValueRow | null,
): AppThemeAdminRow["status"] {
  if (!value) return "missing";
  const draft = value.draft_hex?.trim() || null;
  const published = value.published_hex?.trim() || null;
  if (!draft && !published) return "missing";
  if (draft && published && draft !== published) return "draft_ahead";
  if (published && (!draft || draft === published)) return "published";
  if (draft && !published) return "draft";
  return "draft";
}

export function effectiveThemeHex(row: {
  default_hex: string;
  value?: AppThemeValueRow | null;
  override?: string | null;
}): string {
  if (typeof row.override === "string" && row.override.trim()) {
    return row.override.trim().toUpperCase();
  }
  const draft = row.value?.draft_hex?.trim();
  if (draft) return draft.toUpperCase();
  const published = row.value?.published_hex?.trim();
  if (published) return published.toUpperCase();
  return row.default_hex.toUpperCase();
}

export function themeAuditSnapshot(row: {
  token_key?: string;
  draft_hex?: string | null;
  published_hex?: string | null;
}): Record<string, unknown> {
  return {
    token_key: row.token_key ?? null,
    draft_hex: row.draft_hex ?? null,
    published_hex: row.published_hex ?? null,
  };
}

export function catalogDefaultHex(tokenKey: string): string {
  if (Object.prototype.hasOwnProperty.call(SKG_APP_THEME_DEFAULTS, tokenKey)) {
    return SKG_APP_THEME_DEFAULTS[tokenKey as SkgThemeTokenKey];
  }
  const found = SKG_THEME_TOKEN_CATALOG.find((t) => t.tokenKey === tokenKey);
  return found ? SKG_APP_THEME_DEFAULTS[found.tokenKey] : "#000000";
}

export { normalizeThemeHex as sanitizeThemeHex };
