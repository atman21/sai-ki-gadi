"use client";

import type { AppThemeAdminRow } from "@/lib/app-theme-admin";
import type { SkgThemeTokenKey } from "@/lib/skg-app-theme";

type Props = {
  tokenKeys: readonly SkgThemeTokenKey[];
  byTokenKey: Map<string, AppThemeAdminRow>;
  dirtyColors: Record<string, string>;
  busy: boolean;
  onChange: (tokenKey: string, hex: string) => void;
  onSave: (row: AppThemeAdminRow) => void;
  onPublish: (row: AppThemeAdminRow) => void;
  onReset: (row: AppThemeAdminRow) => void;
};

export function ThemeColorFields({
  tokenKeys,
  byTokenKey,
  dirtyColors,
  busy,
  onChange,
  onSave,
  onPublish,
  onReset,
}: Props) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
        Colors
      </p>
      {tokenKeys.map((tokenKey) => {
        const row = byTokenKey.get(tokenKey);
        if (!row) {
          return (
            <p key={tokenKey} className="text-xs text-amber-700">
              Token “{tokenKey}” not loaded (theme migration may be pending).
            </p>
          );
        }
        const value =
          dirtyColors[tokenKey] ??
          row.effective_hex ??
          row.default_hex;
        return (
          <div
            key={tokenKey}
            className="rounded-xl border border-slate-200 bg-slate-50 p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {row.label}
                </p>
                <p className="text-xs text-slate-500">{row.description}</p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                  {row.token_key}
                </p>
              </div>
              <span
                className="mt-0.5 h-8 w-8 shrink-0 rounded-md border border-slate-300 shadow-inner"
                style={{ backgroundColor: value }}
                title={value}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                type="color"
                className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                value={/^#[0-9A-Fa-f]{6}$/.test(value) ? value : "#000000"}
                disabled={busy}
                onChange={(e) => onChange(tokenKey, e.target.value.toUpperCase())}
              />
              <input
                className="admin-input w-32 font-mono text-sm uppercase"
                value={value}
                disabled={busy}
                onChange={(e) => onChange(tokenKey, e.target.value)}
                placeholder="#0F4C81"
              />
              <span className="text-[11px] text-slate-500">
                Default {row.default_hex}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                className="admin-btn-secondary text-xs"
                disabled={busy}
                onClick={() => onSave(row)}
              >
                Save Draft
              </button>
              <button
                type="button"
                className="admin-btn text-xs"
                disabled={busy}
                onClick={() => onPublish(row)}
              >
                Publish
              </button>
              <button
                type="button"
                className="admin-btn-ghost text-xs"
                disabled={busy}
                onClick={() => onReset(row)}
              >
                Reset to Default
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
