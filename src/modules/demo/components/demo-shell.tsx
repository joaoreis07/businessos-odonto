"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/lib/utils";
import { ProfileDialog } from "../dialogs";
import { DemoStoreProvider } from "../store";
import { DemoAppFrame } from "./demo-app-frame";
import { DemoCtaBar } from "./demo-banner";
import { DemoCommandPalette } from "./demo-command-palette";

export function DemoShell({ children }: { children: React.ReactNode }) {
  return (
    <DemoStoreProvider>
      <DemoShellInner>{children}</DemoShellInner>
    </DemoStoreProvider>
  );
}

function DemoShellInner({ children }: { children: React.ReactNode }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/demonstracao";

  return (
    <>
      <a
        href="#demo-conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Ir para o conteúdo
      </a>
      <DemoAppFrame onProfileClick={() => setProfileOpen(true)}>
        <div className={cn(isHome && "min-h-0")}>{children}</div>
      </DemoAppFrame>
      {isHome ? <DemoCtaBar /> : null}
      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
      <DemoCommandPalette />
    </>
  );
}
