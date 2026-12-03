"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  HomeScreenVisualPreview,
  HOME_PREVIEW_KEY_COVERAGE,
  HOME_PREVIEW_PANES,
  type HomePreviewPane,
} from "@/components/admin/app-text/home-screen-visual-preview";
import { ThemeColorFields } from "@/components/admin/app-text/theme-color-fields";
import {
  APP_TEXT_ENABLED_SCREENS,
  APP_TEXT_LOCALE_LABELS,
  APP_TEXT_LOCALES,
  displayAppTextValue,
  type AppTextAdminRow,
  type AppTextLocale,
} from "@/lib/app-text-admin";
import {
  effectiveThemeHex,
  elementForTextKey,
  resolveThemeMap,
  SKG_THEME_ELEMENTS,
  type AppThemeAdminRow,
  type SkgThemeTokenKey,
} from "@/lib/app-theme-admin";
import { SKG_APP_THEME_DEFAULTS } from "@/lib/skg-app-theme";

type Meta = {
  published_version?: number;
  published_at?: string | null;
};

type ViewMode = "visual" | "list";

function paneForKey(textKey: string): HomePreviewPane {
  for (const pane of HOME_PREVIEW_PANES) {
    if (HOME_PREVIEW_KEY_COVERAGE[pane.id].includes(textKey)) {
      return pane.id;
    }
  }
  return "other";
}

function StatusBadge({ status }: { status: AppTextAdminRow["status"] }) {
  const label =
    status === "draft_ahead"
      ? "Draft ahead"
      : status === "published"
        ? "Published"
        : status === "draft"
          ? "Draft"
          : "Using app default";
  const tone =
    status === "draft_ahead"
      ? "bg-amber-100 text-amber-800"
      : status === "published"
        ? "bg-emerald-100 text-emerald-800"
        : status === "draft"
          ? "bg-sky-100 text-sky-800"
          : "bg-slate-100 text-slate-700";
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}
    >
      {label}
    </span>
  );
}

export function AppTextAdminPanel() {
  const [screen, setScreen] = useState<string>(
    APP_TEXT_ENABLED_SCREENS[0]?.key ?? "home",
  );
  const [locale, setLocale] = useState<AppTextLocale>("en");
  const [section, setSection] = useState("");
  const [q, setQ] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("visual");
  const [previewPane, setPreviewPane] = useState<HomePreviewPane>("main");
  const [items, setItems] = useState<AppTextAdminRow[]>([]);
  const [sections, setSections] = useState<{ key: string; label: string }[]>(
    [],
  );
  const [meta, setMeta] = useState<Meta>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [draftEdits, setDraftEdits] = useState<Record<string, string>>({});
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  );
  /** Local unsaved typing; cleared after save/cancel/select so draftEdits win. */
  const [dirtyEdit, setDirtyEdit] = useState<{
    key: string;
    text: string;
  } | null>(null);
  const [themeItems, setThemeItems] = useState<AppThemeAdminRow[]>([]);
  const [themeMeta, setThemeMeta] = useState<Meta>({});
  const [dirtyColors, setDirtyColors] = useState<Record<string, string>>({});
  const [themeWarning, setThemeWarning] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        screen,
        locale,
      });
      const [textRes, themeRes] = await Promise.all([
        fetch(`/api/admin/app-management/texts?${params.toString()}`, {
          credentials: "same-origin",
        }),
        fetch(`/api/admin/app-management/theme`, {
          credentials: "same-origin",
        }),
      ]);
      const data = await textRes.json().catch(() => ({}));
      if (!textRes.ok || !data.ok) {
        throw new Error(
          data.error ||
            "Failed to load texts (migration may be unapplied on Staging).",
        );
      }
      const nextItems = data.items as AppTextAdminRow[];
      setItems(nextItems);
      setSections(data.sections ?? []);
      setMeta(data.meta ?? {});
      const edits: Record<string, string> = {};
      for (const row of nextItems) {
        edits[row.id] = displayAppTextValue(row);
      }
      setDraftEdits(edits);
      setDirtyEdit(null);

      const themeData = await themeRes.json().catch(() => ({}));
      if (!themeRes.ok || !themeData.ok) {
        setThemeItems([]);
        setThemeMeta({});
        setThemeWarning(
          themeData.error ||
            "Theme colors unavailable (apply skg_app_theme_colors migration on Staging).",
        );
      } else {
        setThemeItems(themeData.items as AppThemeAdminRow[]);
        setThemeMeta(themeData.meta ?? {});
        setThemeWarning(null);
        setDirtyColors({});
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed.");
    } finally {
      setLoading(false);
    }
  }, [locale, screen]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const byKey = useMemo(() => {
    const map = new Map<string, AppTextAdminRow>();
    for (const row of items) map.set(row.text_key, row);
    return map;
  }, [items]);

  const themeByKey = useMemo(() => {
    const map = new Map<string, AppThemeAdminRow>();
    for (const row of themeItems) map.set(row.token_key, row);
    return map;
  }, [themeItems]);

  const previewTheme = useMemo(() => {
    const overrides: Partial<Record<SkgThemeTokenKey, string>> = {};
    for (const row of themeItems) {
      const key = row.token_key as SkgThemeTokenKey;
      overrides[key] = dirtyColors[key] ?? effectiveThemeHex(row);
    }
    return resolveThemeMap({
      ...SKG_APP_THEME_DEFAULTS,
      ...overrides,
    });
  }, [themeItems, dirtyColors]);

  const selectedRow = selectedKey ? byKey.get(selectedKey) ?? null : null;
  const selectedElement =
    SKG_THEME_ELEMENTS.find((e) => e.id === selectedElementId) ?? null;
  const relatedElement =
    selectedElement ??
    (selectedKey ? elementForTextKey(selectedKey) : null);

  const editBuffer =
    selectedRow && dirtyEdit?.key === selectedRow.text_key
      ? dirtyEdit.text
      : selectedRow
        ? (draftEdits[selectedRow.id] ?? displayAppTextValue(selectedRow))
        : "";

  const filteredItems = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((row) => {
      if (section && row.section_key !== section) return false;
      if (!query) return true;
      return (
        row.text_key.toLowerCase().includes(query) ||
        (row.description || "").toLowerCase().includes(query) ||
        (row.default_hint || "").toLowerCase().includes(query) ||
        (draftEdits[row.id] || "").toLowerCase().includes(query) ||
        (row.value?.published_text || "").toLowerCase().includes(query)
      );
    });
  }, [items, section, q, draftEdits]);

  const matchKeys = useMemo(() => {
    if (!q.trim()) return new Set<string>();
    return new Set(filteredItems.map((r) => r.text_key));
  }, [filteredItems, q]);

  const draftAheadCount = useMemo(
    () => items.filter((i) => i.status === "draft_ahead" || i.status === "draft").length,
    [items],
  );
  const missingCount = useMemo(
    () => items.filter((i) => i.status === "missing").length,
    [items],
  );

  const getText = useCallback(
    (textKey: string) => {
      if (dirtyEdit?.key === textKey) return dirtyEdit.text;
      const row = byKey.get(textKey);
      if (!row) return textKey;
      return draftEdits[row.id] ?? displayAppTextValue(row);
    },
    [byKey, draftEdits, dirtyEdit],
  );

  function selectTextKey(textKey: string) {
    setSelectedKey(textKey);
    const el = elementForTextKey(textKey);
    setSelectedElementId(el?.id ?? null);
    setPreviewPane(paneForKey(textKey));
    setDirtyEdit(null);
    setNotice(null);
    setError(null);
  }

  function selectElement(elementId: string) {
    const el = SKG_THEME_ELEMENTS.find((e) => e.id === elementId);
    setSelectedElementId(elementId);
    if (el?.previewPane) setPreviewPane(el.previewPane);
    if (el?.textKeys?.[0]) setSelectedKey(el.textKeys[0]);
    setDirtyEdit(null);
    setNotice(null);
    setError(null);
  }

  function cancelEdit() {
    setDirtyEdit(null);
    setDirtyColors({});
    setNotice("Edit cancelled — drafts unchanged.");
  }

  async function saveDraft(row: AppTextAdminRow, text: string) {
    setSavingId(row.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/app-management/texts/${row.id}`, {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          draft_text: text,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Save failed.");
      }
      setDraftEdits((prev) => ({ ...prev, [row.id]: text }));
      setNotice(`Draft saved — preview updated. Publish when ready.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSavingId(null);
    }
  }

  async function publish(row: AppTextAdminRow, text: string) {
    if (
      !window.confirm(
        `Publish this text for ${APP_TEXT_LOCALE_LABELS[locale]}?\n\n` +
          `“${row.description || row.text_key}”\n\n` +
          `Published text will become available in the Mobile App after it refreshes. Draft-only values never appear for members.`,
      )
    ) {
      return;
    }
    setSavingId(row.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/app-management/texts/${row.id}`, {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          draft_text: text,
          publish: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Publish failed.");
      }
      setNotice(`Published for Mobile App (${APP_TEXT_LOCALE_LABELS[locale]}).`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Publish failed.");
    } finally {
      setSavingId(null);
    }
  }

  async function reset(row: AppTextAdminRow) {
    if (
      !window.confirm(
        `Reset to the app’s built-in default for ${APP_TEXT_LOCALE_LABELS[locale]}?\n\n` +
          `This clears Admin draft and published overrides for this text.`,
      )
    ) {
      return;
    }
    setSavingId(row.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/app-management/texts/${row.id}`, {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, reset: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Reset failed.");
      }
      setNotice("Reset to app default.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reset failed.");
    } finally {
      setSavingId(null);
    }
  }

  function colorValueFor(row: AppThemeAdminRow) {
    return dirtyColors[row.token_key] ?? effectiveThemeHex(row);
  }

  async function saveColorDraft(row: AppThemeAdminRow) {
    setSavingId(row.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/app-management/theme/${row.id}`, {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft_hex: colorValueFor(row) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Color save failed.");
      }
      setNotice(`Color draft saved for ${row.label}.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Color save failed.");
    } finally {
      setSavingId(null);
    }
  }

  async function publishColor(row: AppThemeAdminRow) {
    if (
      !window.confirm(
        `Publish color “${row.label}”?\n\n` +
          `Published colors become available in the Mobile App after refresh. Draft-only colors never reach members.`,
      )
    ) {
      return;
    }
    setSavingId(row.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/app-management/theme/${row.id}`, {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draft_hex: colorValueFor(row),
          publish: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Color publish failed.");
      }
      setNotice(`Published color ${row.label} for Mobile App.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Color publish failed.");
    } finally {
      setSavingId(null);
    }
  }

  async function resetColor(row: AppThemeAdminRow) {
    if (
      !window.confirm(
        `Reset “${row.label}” to the Mobile App default ${row.default_hex}?`,
      )
    ) {
      return;
    }
    setSavingId(row.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/app-management/theme/${row.id}`, {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Color reset failed.");
      }
      setNotice(`Reset ${row.label} to default.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Color reset failed.");
    } finally {
      setSavingId(null);
    }
  }

  const busy = savingId != null;

  return (
    <div className="space-y-5">
      <div className="admin-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="admin-eyebrow">App Management</p>
            <h2 className="admin-section-title mt-1">App Text Manager</h2>
            <p className="admin-caption mt-2 max-w-2xl">
              Click text to edit wording, or click a framed region to edit SKG
              Mobile App colors. Preview uses the real blue theme. Save Draft
              updates the preview only; Publish reaches the Mobile App.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={
                viewMode === "visual" ? "admin-btn text-sm" : "admin-btn-secondary text-sm"
              }
              onClick={() => setViewMode("visual")}
            >
              Visual Editor
            </button>
            <button
              type="button"
              className={
                viewMode === "list" ? "admin-btn text-sm" : "admin-btn-secondary text-sm"
              }
              onClick={() => setViewMode("list")}
            >
              All Texts / List View
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3 text-sm">
          <label>
            Screen
            <select
              className="admin-input mt-1 block"
              value={screen}
              onChange={(e) => setScreen(e.target.value)}
            >
              {APP_TEXT_ENABLED_SCREENS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Language
            <select
              className="admin-input mt-1 block min-w-[140px]"
              value={locale}
              onChange={(e) => setLocale(e.target.value as AppTextLocale)}
            >
              {APP_TEXT_LOCALES.map((l) => (
                <option key={l} value={l}>
                  {APP_TEXT_LOCALE_LABELS[l]} ({l})
                </option>
              ))}
            </select>
          </label>
          <label>
            Section
            <select
              className="admin-input mt-1 block min-w-[160px]"
              value={section}
              onChange={(e) => setSection(e.target.value)}
            >
              <option value="">All sections</option>
              {sections.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-[180px] flex-1">
            Search
            <input
              className="admin-input mt-1 w-full"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Find by wording or place…"
            />
          </label>
          <button
            type="button"
            className="admin-btn-secondary self-end"
            onClick={() => void load()}
            disabled={loading || busy}
          >
            Refresh
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <StatusBadge
            status={
              draftAheadCount > 0
                ? "draft_ahead"
                : missingCount === items.length
                  ? "missing"
                  : "published"
            }
          />
          <span className="admin-caption">
            Text v{meta.published_version ?? 0}
            {meta.published_at
              ? ` · ${new Date(meta.published_at).toLocaleString()}`
              : ""}
            {" · "}Theme v{themeMeta.published_version ?? 0}
            {draftAheadCount ? ` · ${draftAheadCount} text draft(s)` : ""}
            {missingCount ? ` · ${missingCount} text using app default` : ""}
          </span>
        </div>

        {error ? (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
        {themeWarning ? (
          <p className="mt-3 text-sm text-amber-700" role="status">
            {themeWarning}
          </p>
        ) : null}
        {notice ? (
          <p className="mt-3 text-sm text-emerald-700" role="status">
            {notice}
          </p>
        ) : null}
      </div>

      {loading ? (
        <div className="admin-card p-5">
          <p className="admin-caption">Loading texts…</p>
        </div>
      ) : viewMode === "visual" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          {/* LEFT ~40%: editing controls */}
          <div className="admin-card order-1 p-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            {!selectedRow && !selectedElement ? (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center">
                <p className="text-lg font-semibold text-slate-800">
                  Click any highlighted text or framed region in the preview.
                </p>
                <p className="mt-2 max-w-md text-sm text-slate-500">
                  Editing controls open here on the left. The mobile preview stays
                  on the right. Text edits are language-specific; color edits use
                  SKG Mobile App theme tokens.
                </p>
                {filteredItems.length && q.trim() ? (
                  <div className="mt-6 w-full max-w-md text-left">
                    <p className="text-xs font-bold uppercase text-slate-500">
                      Search results
                    </p>
                    <ul className="mt-2 max-h-48 space-y-1 overflow-auto">
                      {filteredItems.slice(0, 12).map((row) => (
                        <li key={row.id}>
                          <button
                            type="button"
                            className="w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-50"
                            onClick={() => selectTextKey(row.text_key)}
                          >
                            <span className="font-semibold text-slate-800">
                              {row.description || row.text_key}
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-500">
                              {row.section_label}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="space-y-5">
                {selectedRow ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        {selectedRow.section_label}
                      </p>
                      <h3 className="mt-1 text-xl font-bold text-slate-900">
                        {selectedRow.description || selectedRow.text_key}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {selectedRow.text_key}
                        {selectedRow.home_scoped_shared
                          ? " · applies on Home tab only"
                          : ""}
                      </p>
                      <div className="mt-2">
                        <StatusBadge status={selectedRow.status} />
                      </div>
                    </div>

                    <label className="block text-sm">
                      <span className="font-semibold text-slate-700">
                        Text ({APP_TEXT_LOCALE_LABELS[locale]})
                      </span>
                      <textarea
                        className="admin-input mt-1 min-h-[120px] w-full text-sm"
                        value={editBuffer}
                        onChange={(e) =>
                          setDirtyEdit({
                            key: selectedRow.text_key,
                            text: e.target.value,
                          })
                        }
                        disabled={busy}
                      />
                    </label>

                    <div className="rounded-xl bg-slate-50 p-3 text-sm">
                      <p className="text-xs font-bold uppercase text-slate-500">
                        App default (English fallback hint)
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-slate-700">
                        {selectedRow.default_hint || "—"}
                      </p>
                      {selectedRow.value?.published_text ? (
                        <>
                          <p className="mt-3 text-xs font-bold uppercase text-slate-500">
                            Currently published
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-slate-700">
                            {selectedRow.value.published_text}
                          </p>
                        </>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="admin-btn"
                        disabled={busy}
                        onClick={() => void saveDraft(selectedRow, editBuffer)}
                      >
                        Save Draft
                      </button>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        disabled={busy}
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="admin-btn"
                        disabled={busy}
                        onClick={() => void publish(selectedRow, editBuffer)}
                      >
                        Publish
                      </button>
                      <button
                        type="button"
                        className="admin-btn-ghost"
                        disabled={busy}
                        onClick={() => void reset(selectedRow)}
                      >
                        Reset to default
                      </button>
                    </div>
                  </div>
                ) : relatedElement ? (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Colors
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                      {relatedElement.label}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {relatedElement.description}
                    </p>
                  </div>
                ) : null}

                {relatedElement ? (
                  <ThemeColorFields
                    tokenKeys={relatedElement.colorTokens}
                    byTokenKey={themeByKey}
                    dirtyColors={dirtyColors}
                    busy={busy}
                    onChange={(tokenKey, hex) =>
                      setDirtyColors((prev) => ({
                        ...prev,
                        [tokenKey]: hex,
                      }))
                    }
                    onSave={(row) => void saveColorDraft(row)}
                    onPublish={(row) => void publishColor(row)}
                    onReset={(row) => void resetColor(row)}
                  />
                ) : null}
              </div>
            )}
          </div>

          {/* RIGHT ~60%: mobile Home preview */}
          <div className="admin-card order-2 p-4">
            <div className="mb-3 flex flex-wrap gap-1.5">
              {HOME_PREVIEW_PANES.map((pane) => (
                <button
                  key={pane.id}
                  type="button"
                  title={pane.hint}
                  className={
                    previewPane === pane.id
                      ? "rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white"
                      : "rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  }
                  onClick={() => setPreviewPane(pane.id)}
                >
                  {pane.label}
                </button>
              ))}
            </div>
            <HomeScreenVisualPreview
              pane={previewPane}
              selectedKey={selectedKey}
              selectedElementId={selectedElementId}
              matchKeys={matchKeys}
              theme={previewTheme}
              getText={getText}
              onSelectText={selectTextKey}
              onSelectElement={selectElement}
            />
          </div>
        </div>
      ) : (
        <div className="admin-card overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--admin-border)] text-xs uppercase tracking-wide text-[var(--admin-text-faint)]">
                <th className="px-4 py-3">Section</th>
                <th className="px-4 py-3">What it is</th>
                <th className="px-4 py-3">Default</th>
                <th className="px-4 py-3">Editable text</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-[var(--admin-text-faint)]"
                  >
                    No matching texts.
                  </td>
                </tr>
              ) : (
                filteredItems.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-[var(--admin-border)] align-top"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      {row.section_label}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">
                        {row.description || row.text_key}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-slate-400">
                        {row.text_key}
                      </div>
                    </td>
                    <td className="max-w-[180px] px-4 py-3 text-xs text-slate-500">
                      {row.default_hint || "—"}
                    </td>
                    <td className="min-w-[220px] px-4 py-3">
                      <textarea
                        className="admin-input min-h-[72px] w-full text-sm"
                        value={draftEdits[row.id] ?? ""}
                        onChange={(e) =>
                          setDraftEdits((prev) => ({
                            ...prev,
                            [row.id]: e.target.value,
                          }))
                        }
                      />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          className="admin-btn-secondary text-xs"
                          disabled={busy}
                          onClick={() =>
                            void saveDraft(row, draftEdits[row.id] ?? "")
                          }
                        >
                          Save draft
                        </button>
                        <button
                          type="button"
                          className="admin-btn text-xs"
                          disabled={busy}
                          onClick={() =>
                            void publish(row, draftEdits[row.id] ?? "")
                          }
                        >
                          Publish
                        </button>
                        <button
                          type="button"
                          className="admin-btn-ghost text-xs"
                          onClick={() => {
                            setViewMode("visual");
                            selectTextKey(row.text_key);
                          }}
                        >
                          Open in visual
                        </button>
                        <button
                          type="button"
                          className="admin-btn-ghost text-xs"
                          disabled={busy}
                          onClick={() => void reset(row)}
                        >
                          Reset
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
