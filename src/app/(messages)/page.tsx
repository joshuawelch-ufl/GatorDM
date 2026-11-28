// Right side of the card when no chat is open
export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 bg-zinc-50 p-8 text-center">
      <p className="text-base font-semibold text-zinc-900">Your messages</p>
      <p className="max-w-xs text-sm text-zinc-500">
        Pick a conversation on the left, or press + to start a new one.
      </p>
    </div>
  );
}
