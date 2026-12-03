import { NextResponse } from "next/server";

import {
  requireAdminPermission,
  safeErrorMessage,
} from "@/lib/admin-api";
import {
  computeAppTextStatus,
  isAppTextLocale,
} from "@/lib/app-text-admin";
import defaultsEn from "@/lib/app-text-defaults-en.json";

/**
 * GET — list Home (or screen) text entries + values for a locale.
 * Requires app.view.
 */
export async function GET(request: Request) {
  const gate = await requireAdminPermission("app.view", {
    request,
    auditModule: "app",
  });
  if (!gate.ok) return gate.response;

  try {
    const url = new URL(request.url);
    const screen = (url.searchParams.get("screen") || "home").trim();
    const localeRaw = (url.searchParams.get("locale") || "en").trim();
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const section = (url.searchParams.get("section") || "").trim();

    if (!isAppTextLocale(localeRaw) && localeRaw.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Invalid locale." },
        { status: 400 },
      );
    }
    const locale = localeRaw;

    const { data: entries, error: entriesError } = await gate.supabase
      .from("skg_app_text_entries")
      .select(
        "id, screen_key, section_key, section_label, text_key, description, home_scoped_shared, sort_order",
      )
      .eq("screen_key", screen)
      .order("sort_order", { ascending: true });

    if (entriesError) {
      return NextResponse.json(
        {
          ok: false,
          error: safeErrorMessage(
            entriesError,
            "Failed to load text entries (migration may be unapplied).",
          ),
        },
        { status: 500 },
      );
    }

    const entryIds = (entries ?? []).map((e) => e.id);
    let valuesByEntry: Record<string, Record<string, unknown>> = {};
    if (entryIds.length) {
      const { data: values, error: valuesError } = await gate.supabase
        .from("skg_app_text_values")
        .select(
          "id, entry_id, locale, draft_text, published_text, draft_updated_at, draft_updated_by, published_at, published_by, updated_at",
        )
        .eq("locale", locale)
        .in("entry_id", entryIds);
      if (valuesError) {
        return NextResponse.json(
          {
            ok: false,
            error: safeErrorMessage(valuesError, "Failed to load text values."),
          },
          { status: 500 },
        );
      }
      valuesByEntry = Object.fromEntries(
        (values ?? []).map((v) => [v.entry_id as string, v]),
      );
    }

    const { data: meta } = await gate.supabase
      .from("skg_app_text_screen_meta")
      .select("screen_key, published_version, published_at, updated_at")
      .eq("screen_key", screen)
      .maybeSingle();

    const defaults = defaultsEn as Record<string, string | null>;

    let rows = (entries ?? []).map((e) => {
      const value = (valuesByEntry[e.id] as
        | (typeof valuesByEntry)[string]
        | undefined) ?? null;
      const valueRow = value
        ? {
            id: String(value.id),
            entry_id: String(value.entry_id),
            locale: String(value.locale),
            draft_text: (value.draft_text as string | null) ?? null,
            published_text: (value.published_text as string | null) ?? null,
            draft_updated_at:
              (value.draft_updated_at as string | null) ?? null,
            draft_updated_by:
              (value.draft_updated_by as string | null) ?? null,
            published_at: (value.published_at as string | null) ?? null,
            published_by: (value.published_by as string | null) ?? null,
            updated_at: (value.updated_at as string | null) ?? null,
          }
        : null;
      return {
        ...e,
        value: valueRow,
        default_hint: defaults[e.text_key] ?? "",
        status: computeAppTextStatus(valueRow),
      };
    });

    if (section) {
      rows = rows.filter((r) => r.section_key === section);
    }
    if (q) {
      rows = rows.filter(
        (r) =>
          r.text_key.toLowerCase().includes(q) ||
          (r.description || "").toLowerCase().includes(q) ||
          (r.default_hint || "").toLowerCase().includes(q) ||
          (r.value?.draft_text || "").toLowerCase().includes(q) ||
          (r.value?.published_text || "").toLowerCase().includes(q),
      );
    }

    const sections = Array.from(
      new Map(
        (entries ?? []).map((e) => [
          e.section_key,
          { key: e.section_key, label: e.section_label },
        ]),
      ).values(),
    );

    return NextResponse.json({
      ok: true,
      screen,
      locale,
      meta: meta ?? {
        screen_key: screen,
        published_version: 0,
        published_at: null,
      },
      sections,
      items: rows,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: safeErrorMessage(error, "Failed to load app texts."),
      },
      { status: 500 },
    );
  }
}
