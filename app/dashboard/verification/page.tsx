import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getAdminSessionPayload } from "@/lib/admin-session";
import { resolveActorFromSession } from "@/lib/admin-rbac";
import { actorCanAccess } from "@/lib/dashboard-ssr-permissions";
import { supabaseAdmin, usingServiceRole } from "@/lib/supabase-admin";
import { loadVerificationQueue } from "@/lib/admin-verification-queue";
import { VerificationQueue } from "./verification-queue";

export const dynamic = "force-dynamic";

export default async function VerificationQueuePage({ searchParams }: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const session = getAdminSessionPayload(await cookies());
  const actor = session ? await resolveActorFromSession(session) : null;
  if (!actorCanAccess(actor, "members.view")) notFound();
  if (!usingServiceRole) throw new Error("Admin database configuration is unavailable.");
  const params = await searchParams;
  const status = params.status === "rejected" ? "rejected" : "pending";
  const page = /^\d{1,8}$/.test(params.page ?? "") ? Math.max(1, Number(params.page)) : 1;
  const members = await loadVerificationQueue(supabaseAdmin, status);
  return <VerificationQueue key={`${status}-${page}`} status={status} members={members} initialPage={page} />;
}
