import Image from "next/image";

export const metadata = { title: "Admin · GatorDM" };

// Background + card stay on screen for the page and the 404,
// so non-admins don't see the page flash away
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col items-center overflow-hidden px-4 py-5 md:py-6">
      {/* Same UF background as the messages page */}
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

      <div className="mt-2 flex h-[min(760px,calc(100dvh-8.5rem))] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
        {children}
      </div>
    </div>
  );
}
