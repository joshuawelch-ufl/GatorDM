import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MessageTime from "@/components/message-time";
import ModerateButtons from "@/components/moderate-buttons";
import { getOpenReports, requireAdmin } from "@/lib/supabase/admin";
import { REASON_LABELS, type ReportReason } from "@/lib/moderation/reasons";

// Background and card come from layout.tsx
export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center bg-zinc-50 text-sm text-zinc-500">
          Loading...
        </div>
      }
    >
      <Reports />
    </Suspense>
  );
}

async function Reports() {
  // Non-admins get a 404, they shouldn't know this page exists
  if (!(await requireAdmin())) notFound();

  const reports = await getOpenReports();

  return (
    <>
      <header className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
        <div>
          <h1 className="text-lg font-bold text-zinc-900">Flagged messages</h1>
          <p className="text-xs text-zinc-500">
            {reports.length} open {reports.length === 1 ? "report" : "reports"}
          </p>
        </div>
        <Link
          href="/"
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
        >
          Back to messages
        </Link>
      </header>

      {reports.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 bg-zinc-50 p-8 text-center">
          <p className="text-base font-semibold text-zinc-900">All clear</p>
          <p className="text-sm text-zinc-500">No flagged messages to review.</p>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-zinc-100 overflow-y-auto">
          {reports.map((report) => (
            <li key={report.id} className="flex flex-col gap-3 px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                  {REASON_LABELS[report.reason as ReportReason] ?? report.reason}
                </span>
                <span className="text-xs text-zinc-400">
                  Flagged {report.created_at && <MessageTime iso={report.created_at} />}
                </span>
              </div>

              {/* The flagged message */}
              <div className="rounded-xl bg-zinc-100 px-4 py-3">
                <p className="whitespace-pre-wrap break-words text-sm text-zinc-900">
                  {report.content}
                </p>
                <p className="mt-1.5 text-xs text-zinc-500">
                  Sent by <span className="font-medium text-zinc-700">{report.sender_name ?? "Unknown"}</span>
                  {report.sender_email && ` (${report.sender_email})`}
                  {report.message_created_at && (
                    <>
                      {" · "}
                      <MessageTime iso={report.message_created_at} />
                    </>
                  )}
                </p>
              </div>

              <p className="text-xs text-zinc-500">
                Reported by <span className="font-medium text-zinc-700">{report.reporter_name ?? "Unknown"}</span>
                {report.reporter_email && ` (${report.reporter_email})`}
              </p>

              {report.details && (
                <p className="border-l-2 border-zinc-200 pl-3 text-sm italic text-zinc-600">
                  {`“${report.details}”`}
                </p>
              )}

              {report.id && <ModerateButtons reportId={report.id} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
