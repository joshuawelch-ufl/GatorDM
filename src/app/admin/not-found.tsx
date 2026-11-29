import Link from "next/link";

// Shown inside the admin card when you're not an admin
export default function AdminNotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 bg-zinc-50 p-8 text-center">
      <p className="text-4xl font-bold text-zinc-900">404</p>
      <p className="text-base font-semibold text-zinc-900">Page not found</p>
      <p className="max-w-xs text-sm text-zinc-500">
        {"This page doesn't exist or you don't have access to it."}
      </p>
      <Link
        href="/"
        className="mt-2 rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
      >
        Back to messages
      </Link>
    </div>
  );
}
