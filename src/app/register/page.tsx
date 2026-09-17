import Image from "next/image";
import Link from "next/link";
import { RegisterForm } from "@/modules/auth/components/register-form";

export default function RegisterPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <Link href="/" className="flex items-center" aria-label="BusinessOS Odonto">
            <Image
              src="/brand/businessos-odonto-logo.png"
              alt="BusinessOS Odonto"
              width={797}
              height={163}
              sizes="200px"
              priority
              className="h-9 w-auto"
            />
          </Link>
          <div>
            <h1 className="text-xl font-semibold tracking-[-0.03em]">Criar clínica</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Cadastre a clínica, crie o acesso de administrador e entre no painel. Comece no plano
              Grátis, sem cartão.
            </p>
          </div>
        </div>
        <div className="surface-card p-6">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
