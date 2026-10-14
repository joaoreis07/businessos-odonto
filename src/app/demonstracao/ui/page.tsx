import type { Metadata } from "next";
import { UiKitShowcase } from "@/modules/demo/components/ui-kit-showcase";

export const metadata: Metadata = {
  title: "Componentes de interface",
};

export default function DemonstracaoUiPage() {
  return <UiKitShowcase />;
}
