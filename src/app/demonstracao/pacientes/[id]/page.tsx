import { DemoPatientRecord } from "@/modules/demo/components/demo-patient-record";

export default async function DemonstracaoPacientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DemoPatientRecord id={id} />;
}
