import type { PropsWithChildren } from "react";
import { Sidebar } from "./sidebar";

export function Layout({ children }: PropsWithChildren) {
  return (
    <div className="flex min-h-screen bg-c-bg text-c-text">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-[1100px] px-6 py-8 pt-[calc(3.5rem+2rem)] md:px-10 md:py-10 md:pt-10">
          {children}
        </div>
      </main>
    </div>
  );
}
