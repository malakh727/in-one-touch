import type { PropsWithChildren } from "react";
import { Sidebar } from "./sidebar";

export function Layout({ children }: PropsWithChildren) {
  return (
    <div className="mx-auto min-h-screen max-w-[1200px] px-4 py-6 md:px-6 xl:px-0">
      <div className="grid min-h-[calc(100vh-3rem)] gap-6 lg:grid-cols-[104px_minmax(0,1fr)] lg:items-start">
        <Sidebar />
        <main className="overflow-hidden rounded-[20px] border border-[#d6d1c4] bg-white/70 px-5 py-6 shadow-[0_22px_50px_rgba(50,40,28,0.06)] md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
