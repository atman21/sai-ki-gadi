import { NextResponse } from "next/server";

import {
  requireAdminPermission,
  safeErrorMessage,
} from "@/lib/admin-api";
import {
  computeThemeStatus,
  effectiveThemeHex,
  SKG_THEME_TOKEN_CATALOG,
} from "@/lib/app-theme-admin";

/**
 * GET — list theme color tokens + draft/published values.
 * Requires app.view.
 */
export async function GET(request: Request) {
  const gate = await requireAdminPermission("app.view", {
    request,
    auditModule: "app",
  });
  if (!gate.ok) return gate.response;

  try {
    const { data: tokens, error: tokensError } = await gate.supabase
      .from("skg_app_theme_tokens")
      .select(
        "id, token_key, label, description, category, default_hex, sort_order",
      )
      .order("sort_order", { ascending: true });

    if (tokensError) {
      return NextResponse.json(
        {
          ok: false,
          error: safeErrorMessage(
            tokensError,
            "Failed to load theme tokens (migration may be unapplied).",
          ),
        },
        { status: 500 },
      );
    }

    const tokenIds = (tokens ?? []).map((t) => t.id);
    let valuesByToken: Record<string, Record<string, unknown>> = {};
    if (tokenIds.length) {
      const { data: values, error: valuesError } = await gate.supabase
        .from("skg_app_theme_values")
        .select(
          "id, token_id, draft_hex, published_hex, draft_updated_at, draft_updated_by, published_at, published_by, updated_at",
        )
        .in("token_id", tokenIds);
      if (valuesError) {
        return NextResponse.json(
          {
            ok: false,
            error: safeErrorMessage(valuesError, "Failed to load theme values."),
          },
          { status: 500 },
        );
      }
      valuesByToken = Object.fromEntries(
        (values ?? []).map((v) => [v.token_id as string, v]),
      );
    }

    const { data: meta } = await gate.supabase
      .from("skg_app_theme_meta")
      .select("published_version, published_at, updated_at")
      .eq("id", 1)
      .maybeSingle();

    const items = (tokens ?? []).map((t) => {
      const raw = valuesByToken[t.id] ?? null;
      const value = raw
        ? {
            id: String(raw.id),
            token_id: String(raw.token_id),
            draft_hex: (raw.draft_hex as string | null) ?? null,
            published_hex: (raw.published_hex as string | null) ?? null,
            draft_updated_at: (raw.draft_updated_at as string | null) ?? null,
            draft_updated_by: (raw.draft_updated_by as string | null) ?? null,
            published_at: (raw.published_at as string | null) ?? null,
            published_by: (raw.published_by as string | null) ?? null,
            updated_at: (raw.updated_at as string | null) ?? null,
          }
        : null;
      return {
        ...t,
        value,
        status: computeThemeStatus(value),
        effective_hex: effectiveThemeHex({
          default_hex: t.default_hex,
          value,
        }),
      };
    });

    return NextResponse.json({
      ok: true,
      meta: meta ?? { published_version: 0, published_at: null },
      catalog: SKG_THEME_TOKEN_CATALOG,
      items,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: safeErrorMessage(error, "Failed to load theme colors."),
      },
      { status: 500 },
    );
  }
}
