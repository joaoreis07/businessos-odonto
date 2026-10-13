import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-xl font-bold text-foreground">Página não encontrada</h1>
      <p className="max-w-md text-sm text-muted-foreground">O endereço que você acessou não existe ou foi movido.</p>
      <Link href="/" className="font-medium text-primary hover:underline">
        Voltar ao início
      </Link>
    </div>
  );
}
