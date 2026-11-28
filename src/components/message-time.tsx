"use client";

// Runs on the client so the time is in the user's timezone (server is UTC)
// "relative": 2:14 PM, Yesterday, Mon, Nov 3 (inbox)
// "time": always 2:14 PM (under chat bubbles)
export default function MessageTime({
  iso,
  format = "relative",
}: {
  iso: string;
  format?: "relative" | "time";
}) {
  const date = new Date(iso);
  const now = new Date();

  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const daysAgo = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);

  let label: string;
  if (format === "time" || daysAgo <= 0) {
    label = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } else if (daysAgo === 1) {
    label = "Yesterday";
  } else if (daysAgo < 7) {
    label = date.toLocaleDateString([], { weekday: "short" });
  } else if (date.getFullYear() === now.getFullYear()) {
    label = date.toLocaleDateString([], { month: "short", day: "numeric" });
  } else {
    label = date.toLocaleDateString();
  }

  return (
    <time dateTime={iso} title={date.toLocaleString()} suppressHydrationWarning>
      {label}
    </time>
  );
}
