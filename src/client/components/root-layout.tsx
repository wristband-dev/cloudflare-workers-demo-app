import type { ReactNode } from 'react';

import { Navbar } from './sticky-navbar';

type Props = {
  children: ReactNode;
};

export function RootLayout({ children }: Props) {
  return (
    <>
      <Navbar />
      <div className="flex flex-col items-center justify-items-center min-h-screen p-8 pt-16 bg-slate-50 dark:bg-slate-900">
        <main className="flex flex-col gap-8 row-start-2 items-center w-full max-w-2xl text-center">{children}</main>
      </div>
    </>
  );
}
