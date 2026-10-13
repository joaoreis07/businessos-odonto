"use client";

import { Button } from "@/shared/components/ui/button";

/** Estado de erro de rota: mensagem em pt-BR e retentativa, nunca tela em branco nem stack trace. */
export function RouteError({ reset, fullScreen = false }: { reset: () => void; fullScreen?: boolean }) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center gap-3 px-6 text-center ${fullScreen ? "min-h-screen" : "min-h-[50vh]"}`}
    >
      <h1 className="text-xl font-bold text-foreground">Algo deu errado</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Não foi possível carregar esta página. Tente novamente; se o problema continuar, contate o suporte.
      </p>
      <Button type="button" onClick={reset}>
        Tentar novamente
      </Button>
    </div>
  );
}
