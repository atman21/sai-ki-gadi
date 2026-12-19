import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const source = read("lib/admin-verification-queue.ts");
const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const module = { exports: {} };
new Function("module", "exports", output)(module, module.exports);
const { loadVerificationQueue, hasQueueDocuments } = module.exports;
const users = Array.from({ length: 205 }, (_, i) => ({ id: String(i + 1).padStart(4, "0"), first_name: "Test", last_name: String(i), phone: null, email: null, membership_type: "gold", verification_status: i < 203 ? "pending" : "rejected" }));
const docs = users.filter((_, i) => i % 2 === 0).map(({ id }) => ({ user_id: id, aadhaar_front_path: "private-path" }));
function mock({ legacy = false, fail = false } = {}) {
  const calls = [];
  const client = { from(table) {
    assert.ok(["users", "user_identity_documents"].includes(table), `Unrelated table: ${table}`);
    let rows = table === "users" ? users : docs;
    let columns = "";
    const q = {
      select(v) { columns = v; calls.push({ table, columns }); return q; },
      eq(k, v) { rows = rows.filter(r => r[k] === v); return q; },
      order() { return q; },
      limit(n) { q.max = n; return q; },
      gt(k, v) { rows = rows.filter(r => r[k] > v); return q; },
      in(k, v) { rows = rows.filter(r => v.includes(r[k])); return q; },
      then(resolve) {
        if (table === "user_identity_documents" && fail) return resolve({ error: { code: "NETWORK" } });
        if (table === "user_identity_documents" && legacy && columns.includes("aadhaar_front_path")) return resolve({ error: { code: "42703" } });
        if (table === "user_identity_documents" && legacy) rows = rows.map(r => ({ user_id: r.user_id, aadhaar_uploaded: true }));
        resolve({ data: rows.slice(0, q.max ?? rows.length), error: null });
      },
    }; return q;
  } };
  return { client, calls };
}
assert.equal(hasQueueDocuments({ user_id: "x" }), false);
assert.equal(hasQueueDocuments({ user_id: "x", gst_uploaded: true }), true);
let { client, calls } = mock();
let pending = await loadVerificationQueue(client, "pending");
assert.equal(pending.length, 102);
assert.equal(new Set(pending.map(r => r.id)).size, 102);
assert.equal(calls.length, 6); // 3 member batches, 3 doc queries
assert.ok(!Object.hasOwn(pending[0], "aadhaar_front_path"));
assert.ok(calls.every(c => !c.columns.includes("aadhaar_number")));
users[0].verification_status = "approved";
pending = await loadVerificationQueue(client, "pending");
assert.equal(pending.length, 101);
assert.ok(!pending.some(r => r.id === "0001"));
({ client, calls } = mock());
const rejected = await loadVerificationQueue(client, "rejected");
assert.equal(rejected.length, 2);
assert.equal(calls.length, 1);
({ client } = mock({ legacy: true }));
assert.equal((await loadVerificationQueue(client, "pending")).length, 101);
({ client } = mock({ fail: true }));
await assert.rejects(loadVerificationQueue(client, "pending"), /Unable to load verification document status/);
const queue = read("app/dashboard/verification/page.tsx");
assert.ok(queue.indexOf('actorCanAccess(actor, "members.view")') < queue.indexOf("await loadVerificationQueue"));
const detail = read("app/dashboard/verification/[userId]/page.tsx");
assert.ok(detail.indexOf('actorCanAccess(actor, "members.view")') < detail.indexOf("fetchAdminUser(userId),"));
const actions = read("app/dashboard/verification/[userId]/verification-actions.tsx");
assert.doesNotMatch(actions, /router\.refresh\(/);
assert.equal((actions.match(/router\.replace\(returnTo\)/g) || []).length, 2);
for (const route of ["verify-user", "reject-user"]) {
  const code = read(`app/api/admin/${route}/route.ts`);
  assert.match(code, /requireAdminPermission\("members\.(approve|reject)"/);
  assert.match(code, /await writeAdminAuditLog/);
  assert.match(code, /revalidatePath\("\/dashboard\/verification"\)/);
}
console.log("PASS: queue filtering and pagination, approved member removal, rejected queue, legacy schema, errors, permissions, audit, single navigation; mocked DB only.");
