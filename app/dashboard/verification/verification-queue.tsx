"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { PhoneNumberAction } from "@/components/admin/phone-number-action";
import { StatusBadge } from "@/components/admin/ui/badge";
import type { VerificationQueueMember, VerificationQueueStatus } from "@/lib/admin-verification-queue";

const PAGE_SIZE = 50;
const membershipLabel = (value: VerificationQueueMember["membershipType"]) => value.charAt(0).toUpperCase() + value.slice(1);

export function VerificationQueue({ status, members, initialPage }: {
  status: VerificationQueueStatus;
  members: VerificationQueueMember[];
  initialPage: number;
}) {
  const router = useRouter();
  const [page, setPage] = useState(initialPage);
  const [refreshing, startTransition] = useTransition();
  const lastPage = Math.max(1, Math.ceil(members.length / PAGE_SIZE));
  const currentPage = Math.min(page, lastPage);
  const visible = members.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function exportPending() {
    const { exportToExcel } = await import("@/lib/export-excel");
    exportToExcel({ sheetName: "Pending Users", filename: `pending-users-${new Date().toISOString().slice(0, 10)}.xlsx`, rows: members.map((user) => ({ Name: user.fullName, Phone: user.phone, Email: user.email, Membership: membershipLabel(user.membershipType) })) });
  }

  return (
    <main className="mx-auto w-full max-w-[1480px] px-3 py-4 sm:px-5 sm:py-6 lg:px-6">
      <Link href="/dashboard" prefetch={false} className="text-sm font-semibold text-indigo-600 hover:underline">← Back to dashboard</Link>
      <div className="my-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Member verification ({members.length})</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/verification" prefetch={false} className={`admin-btn ${status === "pending" ? "admin-btn-primary" : ""}`}>Pending</Link>
          <Link href="/dashboard/verification?status=rejected" prefetch={false} className={`admin-btn ${status === "rejected" ? "admin-btn-primary" : ""}`}>Rejected / Partial</Link>
          <button type="button" className="admin-btn" disabled={refreshing} onClick={() => startTransition(() => router.refresh())}>{refreshing ? "Refreshing…" : "Refresh"}</button>
          {status === "pending" && <button type="button" className="admin-btn admin-btn-success" onClick={() => void exportPending()}>Export to Excel</button>}
        </div>
      </div>
      <div className="admin-table-wrap overflow-x-auto">
        <table className="admin-table">
          <thead><tr>{["Name", "Phone", "Email", "Membership"].map((title) => <th key={title} className="px-4 py-3 text-left">{title}</th>)}</tr></thead>
          <tbody>
            {visible.map((user) => <tr key={user.id}>
              <td className="px-4 py-3"><Link prefetch={false} href={`/dashboard/verification/${encodeURIComponent(user.id)}?from=${status}&page=${currentPage}`} className="font-semibold text-indigo-600 hover:underline">{user.fullName}</Link><p className="text-xs text-slate-500">{user.id.slice(0, 8)}...</p></td>
              <td className="px-4 py-3"><PhoneNumberAction phone={user.phone} emptyLabel="-" /></td>
              <td className="px-4 py-3">{user.email}</td>
              <td className="px-4 py-3"><StatusBadge status={user.membershipType} label={membershipLabel(user.membershipType)} /></td>
            </tr>)}
            {!visible.length && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-500">No {status} members.</td></tr>}
          </tbody>
        </table>
      </div>
      {lastPage > 1 && <div className="mt-4 flex items-center justify-end gap-3"><button type="button" className="admin-btn" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button><span>Page {currentPage} of {lastPage}</span><button type="button" className="admin-btn" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>Next</button></div>}
    </main>
  );
}
