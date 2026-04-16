import Link from "next/link";
import type { ReactNode } from "react";

type PageShellProps = {
  title: string;
  subtitle: string;
  aside?: ReactNode;
  children: ReactNode;
};

export function PageShell({ title, subtitle, aside, children }: PageShellProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-10">
      <div className="surface-panel">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Link href="/" className="game-button game-button-secondary">
                Home
              </Link>
            </div>
            <div className="space-y-3">
              <h1 className="text-3xl font-semibold text-white sm:text-4xl">
                {title}
              </h1>
              <p className="max-w-3xl text-base leading-7 text-slate-300 sm:text-lg">
                {subtitle}
              </p>
            </div>
          </div>
          {aside ? (
            <div className="grid w-full gap-3 md:grid-cols-2 lg:w-[26rem]">
              {aside}
            </div>
          ) : null}
        </div>
      </div>

      <section className="mt-6">{children}</section>
    </main>
  );
}
