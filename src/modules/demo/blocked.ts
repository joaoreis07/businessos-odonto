import { toast } from "sonner";

export const DEMO_BLOCKED_MESSAGE =
  "Esta é uma demonstração. Crie sua clínica para usar o sistema.";

export function notifyDemoBlocked(action?: string) {
  toast.message(action ? `${action} não está disponível na demonstração.` : DEMO_BLOCKED_MESSAGE, {
    description: "Nenhum dado real é criado ou alterado aqui.",
    action: {
      label: "Começar agora",
      onClick: () => {
        window.location.assign("/register");
      },
    },
  });
}
