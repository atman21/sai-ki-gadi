/**
 * App Text Manager admin helpers (Home screen first).
 */

import {
  APP_TEXT_ENABLED_SCREENS,
  APP_TEXT_LOCALE_LABELS,
  APP_TEXT_LOCALES,
  HOME_APP_TEXT_CATALOG,
  type AppTextLocale,
} from "@/lib/app-text-catalog";

export {
  APP_TEXT_ENABLED_SCREENS,
  APP_TEXT_LOCALE_LABELS,
  APP_TEXT_LOCALES,
  HOME_APP_TEXT_CATALOG,
};
export type { AppTextLocale };

export function displayAppTextValue(row: {
  default_hint?: string | null;
  value?: {
    draft_text?: string | null;
    published_text?: string | null;
  } | null;
  override?: string | null;
}): string {
  if (typeof row.override === "string") return row.override;
  const draft = row.value?.draft_text?.trim();
  if (draft) return row.value!.draft_text as string;
  const published = row.value?.published_text?.trim();
  if (published) return row.value!.published_text as string;
  return row.default_hint ?? "";
}

export const APP_TEXT_MAX_LEN = 4000;

export type AppTextValueRow = {
  id: string;
  entry_id: string;
  locale: string;
  draft_text: string | null;
  published_text: string | null;
  draft_updated_at: string | null;
  draft_updated_by: string | null;
  published_at: string | null;
  published_by: string | null;
  updated_at: string | null;
};

export type AppTextEntryRow = {
  id: string;
  screen_key: string;
  section_key: string;
  section_label: string;
  text_key: string;
  description: string | null;
  home_scoped_shared: boolean;
  sort_order: number;
};

export type AppTextAdminRow = AppTextEntryRow & {
  value: AppTextValueRow | null;
  default_hint: string;
  status: "missing" | "draft" | "published" | "draft_ahead";
};

export function isAppTextLocale(value: unknown): value is AppTextLocale {
  return (
    typeof value === "string" &&
    (APP_TEXT_LOCALES as readonly string[]).includes(value)
  );
}

export function sanitizeAppTextContent(
  value: unknown,
): { ok: true; text: string | null } | { ok: false; error: string } {
  if (value === null || value === undefined) {
    return { ok: true, text: null };
  }
  if (typeof value !== "string") {
    return { ok: false, error: "Text must be a string." };
  }
  // Strip control chars except newline/tab; no HTML injection surface for RN Text.
  const cleaned = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, "");
  if (cleaned.length > APP_TEXT_MAX_LEN) {
    return {
      ok: false,
      error: `Text must be at most ${APP_TEXT_MAX_LEN} characters.`,
    };
  }
  const trimmed = cleaned.trim();
  return { ok: true, text: trimmed.length ? cleaned : null };
}

export function computeAppTextStatus(
  value: AppTextValueRow | null,
): AppTextAdminRow["status"] {
  if (!value) return "missing";
  const draft = value.draft_text?.trim() || null;
  const published = value.published_text?.trim() || null;
  if (!draft && !published) return "missing";
  if (draft && published && draft !== published) return "draft_ahead";
  if (published && !draft) return "published";
  if (published && draft === published) return "published";
  if (draft && !published) return "draft";
  return "draft";
}

export function appTextAuditSnapshot(row: {
  text_key?: string;
  locale?: string;
  draft_text?: string | null;
  published_text?: string | null;
}): Record<string, unknown> {
  return {
    text_key: row.text_key ?? null,
    locale: row.locale ?? null,
    draft_len: row.draft_text?.length ?? 0,
    published_len: row.published_text?.length ?? 0,
    has_draft: Boolean(row.draft_text?.trim()),
    has_published: Boolean(row.published_text?.trim()),
  };
}
