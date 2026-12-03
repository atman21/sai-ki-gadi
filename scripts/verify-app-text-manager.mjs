/**
 * Static verification for SKG App Text Manager (Home).
 * Run: node scripts/verify-app-text-manager.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const mobileRoot = path.resolve(root, "../sai-ki-gadi-app");
const require = createRequire(import.meta.url);

function file(rel, base = root) {
  return fs.readFileSync(path.join(base, rel), "utf8");
}

function loadTs(rel, base = root, stubs = {}) {
  const abs = path.join(base, rel);
  const source = fs.readFileSync(abs, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      resolveJsonModule: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: abs,
  });
  const module = { exports: {} };
  const localRequire = (id) => {
    if (Object.prototype.hasOwnProperty.call(stubs, id)) return stubs[id];
    if (id.endsWith(".json")) {
      return require(path.join(path.dirname(abs), id));
    }
    if (id.startsWith("@/")) {
      const mapped = id.replace(/^@\//, "");
      const candidateTs = path.join(base, `${mapped}.ts`);
      if (fs.existsSync(candidateTs)) {
        return loadTs(path.relative(base, candidateTs), base, stubs);
      }
    }
    return require(id);
  };
  // eslint-disable-next-line no-new-func
  const fn = new Function("exports", "require", "module", outputText);
  fn(module.exports, localRequire, module);
  return module.exports;
}

{
  const nav = file("lib/app-management-nav.ts");
  assert.match(nav, /app-text/);
  assert.match(nav, /App Text Manager/);
  const perms = file("lib/admin-permissions.ts");
  assert.match(perms, /"app-text": "app\.view"/);
  const gate = file("components/admin/app-management-access-gate.tsx");
  assert.match(gate, /AppTextAdminPanel/);
  const icons = file("app/dashboard/admin-nav-icons.tsx");
  assert.match(icons, /"app-text"/);
  const audit = file("lib/admin-audit-labels.ts");
  assert.match(audit, /app\.text\.publish/);
  console.log("OK: Admin nav + permissions + gate");
}

{
  for (const rel of [
    "app/api/admin/app-management/texts/route.ts",
    "app/api/admin/app-management/texts/[entryId]/route.ts",
  ]) {
    const src = file(rel);
    assert.match(src, /requireAdminPermission/);
    assert.match(src, /app\.(view|manage)/);
  }
  const put = file("app/api/admin/app-management/texts/[entryId]/route.ts");
  assert.match(put, /app\.manage/);
  assert.match(put, /Cannot publish empty text/);
  assert.match(put, /app\.text\.publish/);
  assert.match(put, /app\.text\.draft_save/);
  assert.match(put, /app\.text\.reset/);
  console.log("OK: Admin APIs gated (view list / manage mutate)");
}

{
  const panel = file("components/admin/app-text-admin-panel.tsx");
  assert.match(panel, /App Text Manager/);
  assert.match(panel, /Visual Editor/);
  assert.match(panel, /All Texts \/ List View/);
  assert.match(panel, /Click any highlighted text or framed region/);
  assert.match(panel, /Publish/);
  assert.match(panel, /Save Draft/);
  assert.match(panel, /Reset/);
  assert.match(panel, /HomeScreenVisualPreview/);
  assert.match(panel, /ThemeColorFields/);
  assert.match(panel, /onSelectElement/);
  assert.match(panel, /LEFT ~40%: editing controls/);
  assert.match(panel, /RIGHT ~60%: mobile Home preview/);
  assert.match(panel, /lg:grid-cols-\[minmax\(0,2fr\)_minmax\(0,3fr\)\]/);
  console.log("OK: Admin visual editor panel workflow");
}

{
  const theme = loadTs("lib/skg-app-theme.ts");
  assert.equal(theme.SKG_APP_THEME_DEFAULTS.primary, "#0F4C81");
  assert.equal(theme.SKG_APP_THEME_DEFAULTS.heroBackground, "#0F4C81");
  assert.equal(theme.SKG_APP_THEME_DEFAULTS.primaryButton, "#0F4C81");
  assert.ok(theme.normalizeThemeHex("#0f4c81").ok);
  assert.equal(theme.normalizeThemeHex("#0f4c81").hex, "#0F4C81");
  assert.equal(theme.normalizeThemeHex("nope").ok, false);
  assert.ok(theme.SKG_THEME_ELEMENTS.length >= 6);
  const preview = file(
    "components/admin/app-text/home-screen-visual-preview.tsx",
  );
  assert.doesNotMatch(preview, /#0f766e|bg-teal-|teal-700/);
  assert.match(preview, /#0F4C81|heroBackground|SKG_APP_THEME_DEFAULTS/);
  console.log("OK: SKG blue theme defaults + preview not teal");
}

{
  for (const rel of [
    "app/api/admin/app-management/theme/route.ts",
    "app/api/admin/app-management/theme/[tokenId]/route.ts",
  ]) {
    const src = file(rel);
    assert.match(src, /requireAdminPermission/);
    assert.match(src, /app\.(view|manage)/);
  }
  const put = file("app/api/admin/app-management/theme/[tokenId]/route.ts");
  assert.match(put, /app\.theme\.publish/);
  assert.match(put, /Cannot publish empty color/);
  const mig = file(
    "supabase/migrations/20261203160000_skg_app_theme_colors.sql",
    mobileRoot,
  );
  assert.match(mig, /get_skg_app_theme_published/);
  assert.match(mig, /Never includes draft_hex/);
  console.log("OK: Theme APIs + migration (published-only RPC)");
}

{
  const preview = file(
    "components/admin/app-text/home-screen-visual-preview.tsx",
  );
  assert.match(preview, /HOME_PREVIEW_KEY_COVERAGE/);
  assert.match(preview, /home\.quickLinks/);
  assert.match(preview, /tabs\.home/);
  assert.match(preview, /verificationReminder\.title/);
  assert.match(preview, /announcements\.videoUnavailable/);
  const hotspot = file("components/admin/app-text/editable-hotspot.tsx");
  assert.match(hotspot, /data-app-text-key/);
  console.log("OK: Visual preview + click hotspots");
}

{
  const catalog = loadTs("lib/app-text-catalog.ts");
  const preview = file(
    "components/admin/app-text/home-screen-visual-preview.tsx",
  );
  const covered = new Set(
    [...preview.matchAll(/["']([a-zA-Z][a-zA-Z0-9_.]+)["']/g)].map((m) => m[1]),
  );
  for (const key of catalog.HOME_APP_TEXT_KEYS) {
    assert.ok(
      covered.has(key),
      `Preview coverage missing catalog key: ${key}`,
    );
  }
  assert.equal(catalog.HOME_APP_TEXT_KEYS.length, 61);
  console.log("OK: All 61 Home keys represented in visual panes");
}

{
  const helpers = loadTs("lib/app-text-admin.ts");
  assert.equal(helpers.sanitizeAppTextContent("<b>Hi</b>").ok, true);
  assert.equal(helpers.sanitizeAppTextContent("<b>Hi</b>").text, "Hi");
  assert.equal(helpers.sanitizeAppTextContent("   ").text, null);
  assert.equal(
    helpers.computeAppTextStatus({
      draft_text: "A",
      published_text: null,
    }),
    "draft",
  );
  assert.equal(
    helpers.computeAppTextStatus({
      draft_text: "A",
      published_text: "A",
    }),
    "published",
  );
  assert.equal(
    helpers.computeAppTextStatus({
      draft_text: "B",
      published_text: "A",
    }),
    "draft_ahead",
  );
  console.log("OK: sanitize + status helpers");
}

{
  const catalog = loadTs("lib/app-text-catalog.ts");
  assert.equal(catalog.HOME_APP_TEXT_KEYS.length, 61);
  assert.ok(catalog.HOME_SCOPED_SHARED_KEYS.has("tabs.home"));
  console.log("OK: Admin catalog 61 Home keys");
}

{
  const mig = file(
    "supabase/migrations/20261203120000_skg_app_text_manager.sql",
    mobileRoot,
  );
  assert.match(mig, /skg_app_text_entries/);
  assert.match(mig, /skg_app_text_values/);
  assert.match(mig, /get_skg_app_text_published/);
  assert.match(mig, /unique \(entry_id, locale\)/i);
  assert.match(mig, /unique \(screen_key, text_key\)/i);
  assert.doesNotMatch(
    mig.slice(
      mig.indexOf("get_skg_app_text_published"),
      mig.indexOf("comment on function public.get_skg_app_text_published"),
    ),
    /v\.draft_text/,
  );
  console.log("OK: Mobile migration + published-only RPC");
}

{
  const mobileHome = file("app/(app)/(tabs)/home.tsx", mobileRoot);
  assert.match(mobileHome, /useHomeAppText/);
  const service = file("services/app-text/app-text.service.ts", mobileRoot);
  assert.match(service, /get_skg_app_text_published/);
  assert.match(service, /AsyncStorage/);
  const ctx = file("contexts/app-text-overrides-context.tsx", mobileRoot);
  assert.match(ctx, /AppTextOverridesProvider/);
  console.log("OK: Mobile Home integration + cache service");
}

console.log("\nAll App Text Manager static checks passed.");
console.log(
  "NOTE: Staging migration application is pending explicit authorization.",
);
console.log("Production was not modified.");
