import Image from "next/image";
import { Suspense } from "react";
import Sidebar, { SidebarSkeleton } from "@/components/sidebar";

// Shared by the home page and every chat, so the inbox stays on the left
export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col items-center overflow-hidden px-4 py-5 md:py-6">
      {/* Diagonal UF orange / white / blue background */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-white">
        <div className="absolute inset-0 bg-[#FA4616] [clip-path:polygon(0_0,42%_0,0_100%)]" />
        <div className="absolute inset-0 bg-[#0021A5] [clip-path:polygon(100%_0,100%_100%,63%_100%)]" />
      </div>

      <Image
        src="/logo.png"
        alt="GatorDM, UF student messaging"
        width={450}
        height={160}
        priority
        className="h-auto w-44 md:w-56"
      />

      {/* The white card: inbox on the left, chat on the right.
          On phones only one side shows: the inbox on "/", the chat when one is open (data-chat). */}
      <div className="group/card mt-2 flex h-[min(760px,calc(100dvh-8.5rem))] w-full max-w-5xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
        <aside className="flex min-h-0 w-full flex-col border-zinc-200 group-has-[[data-chat]]/card:hidden md:w-80 md:shrink-0 md:border-r md:group-has-[[data-chat]]/card:flex">
          <Suspense fallback={<SidebarSkeleton />}>
            <Sidebar />
          </Suspense>
        </aside>

        <main className="hidden min-h-0 min-w-0 flex-1 flex-col group-has-[[data-chat]]/card:flex md:flex">
          {children}
        </main>
      </div>
    </div>
  );
}
