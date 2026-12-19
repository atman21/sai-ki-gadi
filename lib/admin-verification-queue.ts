import type { SupabaseClient } from "@supabase/supabase-js";

export type VerificationQueueStatus = "pending" | "rejected";
export type VerificationQueueMember = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  membershipType: "regular" | "silver" | "gold" | "platinum";
};

type MemberRow = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  email: string | null;
  membership_type: string | null;
};

type DocumentRow = {
  user_id: string;
  driving_license_front_path?: string | null;
  driving_license_back_path?: string | null;
  aadhaar_front_path?: string | null;
  aadhaar_back_path?: string | null;
  aadhaar_uploaded?: boolean | null;
  pan_uploaded?: boolean | null;
  gst_uploaded?: boolean | null;
  aadhaar_file_path?: string | null;
  pan_file_path?: string | null;
  gst_file_path?: string | null;
};

export function hasQueueDocuments(row: DocumentRow): boolean {
  return Boolean(row.driving_license_front_path || row.driving_license_back_path ||
    row.aadhaar_front_path || row.aadhaar_back_path || row.aadhaar_uploaded ||
    row.pan_uploaded || row.gst_uploaded || row.aadhaar_file_path ||
    row.pan_file_path || row.gst_file_path);
}

export function toQueueMember(user: MemberRow): VerificationQueueMember {
  const membership = user.membership_type;
  return {
    id: user.id,
    fullName: `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || user.email || user.phone || "Unknown user",
    phone: user.phone ?? "—",
    email: user.email ?? "—",
    membershipType: membership === "silver" || membership === "gold" || membership === "platinum" ? membership : "regular",
  };
}

// Query only the review queue, not all members, bookings or dashboard stats.
// Small ID batches avoid large URLs. Never return a partial queue on query failure.
const BATCH_SIZE = 100;
export async function loadVerificationQueue(supabase: SupabaseClient, status: VerificationQueueStatus): Promise<VerificationQueueMember[]> {
  const result: VerificationQueueMember[] = [];
  let after: string | undefined;
  for (;;) {
    let query = supabase.from("users")
      .select("id, first_name, last_name, phone, email, membership_type")
      .eq("verification_status", status).order("id", { ascending: true }).limit(BATCH_SIZE);
    if (after) query = query.gt("id", after);
    const { data, error } = await query;
    if (error) throw new Error("Unable to load verification queue.");
    const members = (data ?? []) as MemberRow[];
    if (members.length === 0) break;
    if (status === "rejected") {
      result.push(...members.map(toQueueMember));
    } else {
      const ids = members.map((row) => row.id);
      let docs = await supabase.from("user_identity_documents")
        .select("user_id, driving_license_front_path, driving_license_back_path, aadhaar_front_path, aadhaar_back_path").in("user_id", ids);
      // Match the existing dashboard's legacy-schema fallback, but do not
      // mask transport/permission failures as missing documents.
      if (docs.error && (docs.error.code === "42703" || docs.error.code === "PGRST204")) {
        docs = await supabase.from("user_identity_documents")
          .select("user_id, aadhaar_uploaded, pan_uploaded, gst_uploaded, aadhaar_file_path, pan_file_path, gst_file_path").in("user_id", ids) as typeof docs;
      }
      if (docs.error) throw new Error("Unable to load verification document status.");
      const uploaded = new Set(((docs.data ?? []) as DocumentRow[]).filter(hasQueueDocuments).map((row) => row.user_id));
      result.push(...members.filter((row) => uploaded.has(row.id)).map(toQueueMember));
    }
    if (members.length < BATCH_SIZE) break;
    after = members[members.length - 1].id;
  }
  return result;
}
