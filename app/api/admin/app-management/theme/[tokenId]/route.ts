import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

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
  normalizeThemeHex,
  themeAuditSnapshot,
} from "@/lib/app-theme-admin";

type Ctx = { params: Promise<{ tokenId: string }> };

/**
 * PUT — save draft and/or publish / reset one theme color token.
 * Body: { draft_hex?, publish?: boolean, reset?: boolean }
 */
export async function PUT(request: Request, context: Ctx) {
  const gate = await requireAdminPermission("app.manage", {
    request,
    auditModule: "app",
  });
  if (!gate.ok) return gate.response;

  const { tokenId } = await context.params;
  const auditBase = {
    actor: gate.actor,
    module: "app",
    resourceType: "skg_app_theme_values",
    resourceId: tokenId,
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
    const publish = payload.publish === true;
    const reset = payload.reset === true;

    const { data: token, error: tokenError } = await gate.supabase
      .from("skg_app_theme_tokens")
      .select("id, token_key, default_hex")
      .eq("id", tokenId)
      .maybeSingle();

    if (tokenError || !token) {
      return NextResponse.json(
        { ok: false, error: "Theme token not found." },
        { status: 404 },
      );
    }

    const { data: existing } = await gate.supabase
      .from("skg_app_theme_values")
      .select("*")
      .eq("token_id", tokenId)
      .maybeSingle();

    if (reset) {
      if (existing?.id) {
        const { error } = await gate.supabase
          .from("skg_app_theme_values")
          .update({
            draft_hex: null,
            published_hex: null,
            draft_updated_at: new Date().toISOString(),
            draft_updated_by: gate.actor.id,
            published_at: null,
            published_by: null,
          })
          .eq("id", existing.id);
        if (error) {
          void recordFailure({
            ...auditBase,
            action: "app.theme.reset",
            description: "Failed to reset theme color",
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
      await bumpThemeVersion(gate.supabase);
      void recordChange({
        ...auditBase,
        action: "app.theme.reset",
        description: `Reset theme color ${token.token_key}`,
        changedFields: ["draft_hex", "published_hex"],
        beforeData: themeAuditSnapshot({
          token_key: token.token_key,
          draft_hex: existing?.draft_hex ?? null,
          published_hex: existing?.published_hex ?? null,
        }),
        afterData: themeAuditSnapshot({
          token_key: token.token_key,
          draft_hex: null,
          published_hex: null,
        }),
      });
      return NextResponse.json({ ok: true, reset: true });
    }

    let draftHex = existing?.draft_hex ?? null;
    if (payload.draft_hex !== undefined) {
      const sanitized = normalizeThemeHex(payload.draft_hex);
      if (!sanitized.ok) {
        return NextResponse.json(
          { ok: false, error: sanitized.error },
          { status: 400 },
        );
      }
      draftHex = sanitized.hex;
    }

    let publishedHex = existing?.published_hex ?? null;
    let publishedAt = existing?.published_at ?? null;
    let publishedBy = existing?.published_by ?? null;

    if (publish) {
      const toPublish = draftHex ?? publishedHex;
      if (!toPublish || !String(toPublish).trim()) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Cannot publish empty color. Use Reset to restore the Mobile App default.",
          },
          { status: 400 },
        );
      }
      publishedHex = toPublish;
      draftHex = toPublish;
      publishedAt = new Date().toISOString();
      publishedBy = gate.actor.id;
    }

    const row = {
      token_id: tokenId,
      draft_hex: draftHex,
      published_hex: publishedHex,
      draft_updated_at: new Date().toISOString(),
      draft_updated_by: gate.actor.id,
      published_at: publishedAt,
      published_by: publishedBy,
    };

    const { data: saved, error } = await gate.supabase
      .from("skg_app_theme_values")
      .upsert(row, { onConflict: "token_id" })
      .select("*")
      .maybeSingle();

    if (error) {
      void recordFailure({
        ...auditBase,
        action: publish ? "app.theme.publish" : "app.theme.draft_save",
        description: "Failed to save theme color",
        reason: error.message,
      });
      return NextResponse.json(
        {
          ok: false,
          error: safeErrorMessage(error, "Failed to save color."),
        },
        { status: 500 },
      );
    }

    if (publish) {
      await bumpThemeVersion(gate.supabase);
    }

    void recordChange({
      ...auditBase,
      action: publish ? "app.theme.publish" : "app.theme.draft_save",
      description: `${publish ? "Published" : "Saved draft for"} theme ${token.token_key}`,
      changedFields: publish
        ? ["draft_hex", "published_hex", "published_at"]
        : ["draft_hex"],
      beforeData: themeAuditSnapshot({
        token_key: token.token_key,
        draft_hex: existing?.draft_hex ?? null,
        published_hex: existing?.published_hex ?? null,
      }),
      afterData: themeAuditSnapshot({
        token_key: token.token_key,
        draft_hex: saved?.draft_hex ?? null,
        published_hex: saved?.published_hex ?? null,
      }),
    });

    return NextResponse.json({ ok: true, value: saved, published: publish });
  } catch (error) {
    void recordFailure({
      ...auditBase,
      action: "app.theme.draft_save",
      description: "Failed to save theme color",
      reason: safeErrorMessage(error, "save_failed"),
    });
    return NextResponse.json(
      {
        ok: false,
        error: safeErrorMessage(error, "Failed to save color."),
      },
      { status: 500 },
    );
  }
}

async function bumpThemeVersion(supabase: SupabaseClient) {
  const { data: meta } = await supabase
    .from("skg_app_theme_meta")
    .select("published_version")
    .eq("id", 1)
    .maybeSingle();
  const next = Number(meta?.published_version ?? 0) + 1;
  await supabase.from("skg_app_theme_meta").upsert(
    {
      id: 1,
      published_version: next,
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
}
