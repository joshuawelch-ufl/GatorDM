// UF orange, UF blue, black (same as Figma)
const AVATAR_COLORS = ["bg-[#FA4616]", "bg-[#0021A5]", "bg-zinc-900"];

const SIZES = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
};

// "Reggie Borelus" -> "Rb"
function initials(name: string | null) {
  const parts = (name ?? "").trim().split(/\s+/);
  const first = parts[0]?.charAt(0).toUpperCase() ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0).toLowerCase() : "";
  return first + last;
}

// Same person always gets the same color
function avatarColor(id: string | null) {
  let hash = 0;
  for (const ch of id ?? "") hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function Avatar({
  id,
  name,
  size = "md",
}: {
  id: string | null;
  name: string | null;
  size?: keyof typeof SIZES;
}) {
  return (
    <div
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${SIZES[size]} ${avatarColor(id)}`}
    >
      {initials(name)}
    </div>
  );
}
