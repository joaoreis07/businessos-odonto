"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function DemoCtaBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:left-60">
      <div className="flex min-w-0 items-center gap-2 overflow-x-auto overscroll-x-contain px-3 py-2.5 [scrollbar-width:thin] sm:px-4 lg:px-8">
        <p className="mr-auto hidden min-w-0 truncate text-xs text-muted-foreground md:block">
          Gostou do que viu? Crie a clínica no plano Grátis.
        </p>
        <Button asChild size="sm" variant="ghost" className="min-h-10 sm:min-h-8">
          <Link href="/">Voltar ao site</Link>
        </Button>
        <Button asChild size="sm" variant="outline" className="min-h-10 sm:min-h-8">
          <Link href="/login">Entrar</Link>
        </Button>
        <Button asChild size="sm" className="min-h-10 sm:min-h-8">
          <Link href="/register">
            Começar agora
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
