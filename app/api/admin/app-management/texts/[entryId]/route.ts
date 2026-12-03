import { NextResponse } from "next/server";

import {
  requireAdminPermission,
  safeErrorMessage,
} from "@/lib/admin-api";
import {
  clientMetaFromRequest,
  recordChange,
  recordFailure,
} from "@/lib/admin-audit";
import {
  appTextAuditSnapshot,
  sanitizeAppTextContent,
} from "@/lib/app-text-admin";
import type { SupabaseClient } from "@supabase/supabase-js";

type Ctx = { params: Promise<{ entryId: string }> };

/**
 * PUT — save draft and/or publish / reset for one entry + locale.
 * Body: { locale, draft_text?, publish?: boolean, reset?: boolean }
 */
export async function PUT(request: Request, context: Ctx) {
  const gate = await requireAdminPermission("app.manage", {
    request,
    auditModule: "app",
  });
  if (!gate.ok) return gate.response;

  const { entryId } = await context.params;
  const auditBase = {
    actor: gate.actor,
    module: "app",
    resourceType: "skg_app_text_values",
    resourceId: entryId,
    ...clientMetaFromRequest(request),
  };

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "Invalid payload." },
        { status: 400 },
      );
    }
    const payload = body as Record<string, unknown>;
    const localeRaw =
      typeof payload.locale === "string" ? payload.locale.trim().toLowerCase() : "";
    if (
      !localeRaw ||
      localeRaw.length < 2 ||
      localeRaw.length > 16 ||
      !/^[a-z]{2,16}$/.test(localeRaw)
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "locale must be a 2–16 letter language code (e.g. en, hi).",
        },
        { status: 400 },
      );
    }
    const locale = localeRaw;
    const publish = payload.publish === true;
    const reset = payload.reset === true;

    const { data: entry, error: entryError } = await gate.supabase
      .from("skg_app_text_entries")
      .select("id, screen_key, text_key")
      .eq("id", entryId)
      .maybeSingle();

    if (entryError || !entry) {
      return NextResponse.json(
        { ok: false, error: "Text entry not found." },
        { status: 404 },
      );
    }

    const { data: existing } = await gate.supabase
      .from("skg_app_text_values")
      .select("*")
      .eq("entry_id", entryId)
      .eq("locale", locale)
      .maybeSingle();

    if (reset) {
      if (existing?.id) {
        const { error } = await gate.supabase
          .from("skg_app_text_values")
          .update({
            draft_text: null,
            published_text: null,
            draft_updated_at: new Date().toISOString(),
            draft_updated_by: gate.actor.id,
            published_at: null,
            published_by: null,
          })
          .eq("id", existing.id);
        if (error) {
          void recordFailure({
            ...auditBase,
            action: "app.text.reset",
            description: "Failed to reset app text",
            reason: error.message,
          });
          return NextResponse.json(
            {
              ok: false,
              error: safeErrorMessage(error, "Failed to reset."),
            },
            { status: 500 },
          );
        }
      }
      await bumpScreenVersion(gate.supabase, entry.screen_key);
      void recordChange({
        ...auditBase,
        action: "app.text.reset",
        description: `Reset app text ${entry.text_key} (${locale})`,
        changedFields: ["draft_text", "published_text"],
        beforeData: appTextAuditSnapshot({
          text_key: entry.text_key,
          locale,
          draft_text: existing?.draft_text ?? null,
          published_text: existing?.published_text ?? null,
        }),
        afterData: appTextAuditSnapshot({
          text_key: entry.text_key,
          locale,
          draft_text: null,
          published_text: null,
        }),
      });
      return NextResponse.json({ ok: true, reset: true });
    }

    let draftText = existing?.draft_text ?? null;
    if (payload.draft_text !== undefined) {
      const sanitized = sanitizeAppTextContent(payload.draft_text);
      if (!sanitized.ok) {
        return NextResponse.json(
          { ok: false, error: sanitized.error },
          { status: 400 },
        );
      }
      draftText = sanitized.text;
    }

    let publishedText = existing?.published_text ?? null;
    let publishedAt = existing?.published_at ?? null;
    let publishedBy = existing?.published_by ?? null;

    if (publish) {
      const toPublish = draftText ?? publishedText;
      if (!toPublish || !String(toPublish).trim()) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Cannot publish empty text. Clear via Reset to use Mobile i18n fallback.",
          },
          { status: 400 },
        );
      }
      publishedText = toPublish;
      draftText = toPublish;
      publishedAt = new Date().toISOString();
      publishedBy = gate.actor.id;
    }

    const row = {
      entry_id: entryId,
      locale,
      draft_text: draftText,
      published_text: publishedText,
      draft_updated_at: new Date().toISOString(),
      draft_updated_by: gate.actor.id,
      published_at: publishedAt,
      published_by: publishedBy,
    };

    const { data: saved, error } = await gate.supabase
      .from("skg_app_text_values")
      .upsert(row, { onConflict: "entry_id,locale" })
      .select("*")
      .maybeSingle();

    if (error) {
      void recordFailure({
        ...auditBase,
        action: publish ? "app.text.publish" : "app.text.draft_save",
        description: "Failed to save app text",
        reason: error.message,
      });
      return NextResponse.json(
        {
          ok: false,
          error: safeErrorMessage(error, "Failed to save text."),
        },
        { status: 500 },
      );
    }

    if (publish) {
      await bumpScreenVersion(gate.supabase, entry.screen_key);
    }

    void recordChange({
      ...auditBase,
      action: publish ? "app.text.publish" : "app.text.draft_save",
      description: `${publish ? "Published" : "Saved draft for"} ${entry.text_key} (${locale})`,
      changedFields: publish
        ? ["draft_text", "published_text", "published_at"]
        : ["draft_text"],
      beforeData: appTextAuditSnapshot({
        text_key: entry.text_key,
        locale,
        draft_text: existing?.draft_text ?? null,
        published_text: existing?.published_text ?? null,
      }),
      afterData: appTextAuditSnapshot({
        text_key: entry.text_key,
        locale,
        draft_text: saved?.draft_text ?? null,
        published_text: saved?.published_text ?? null,
      }),
    });

    return NextResponse.json({ ok: true, value: saved, published: publish });
  } catch (error) {
    void recordFailure({
      ...auditBase,
      action: "app.text.draft_save",
      description: "Failed to save app text",
      reason: safeErrorMessage(error, "save_failed"),
    });
    return NextResponse.json(
      {
        ok: false,
        error: safeErrorMessage(error, "Failed to save text."),
      },
      { status: 500 },
    );
  }
}

async function bumpScreenVersion(
  supabase: SupabaseClient,
  screenKey: string,
) {
  const { data: meta } = await supabase
    .from("skg_app_text_screen_meta")
    .select("published_version")
    .eq("screen_key", screenKey)
    .maybeSingle();
  const next = Number(meta?.published_version ?? 0) + 1;
  await supabase.from("skg_app_text_screen_meta").upsert(
    {
      screen_key: screenKey,
      published_version: next,
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "screen_key" },
  );
}
