import { toast } from "sonner";

export function notifyDemoSaved(message: string) {
  toast.success(message, {
    description: "Só nesta demonstração. Nada é gravado em clínicas reais.",
  });
}
