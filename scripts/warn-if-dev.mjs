// No Windows, `prisma generate` (dentro de `pnpm build`) falha com EPERM se o next dev
// estiver com o query engine aberto. Este script só avisa; não interrompe o build.
import { execSync } from "node:child_process";

if (process.platform !== "win32") process.exit(0);

let lines = "";
try {
  lines = execSync(
    "powershell -NoProfile -Command \"Get-CimInstance Win32_Process -Filter \\\"Name='node.exe'\\\" | Select-Object -ExpandProperty CommandLine\"",
    { encoding: "utf8" },
  );
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`Não foi possível verificar se o next dev está aberto: ${message}`);
  process.exit(0);
}

const devAberto = lines.split(/\r?\n/).some((line) => /next[\\/]dist/.test(line) && /[/\\]businessos-odonto[\\/]/.test(line));
if (devAberto) {
  console.warn(
    "AVISO: pare o next dev antes de pnpm build. No Windows o Prisma não consegue substituir o query engine (EPERM) enquanto o servidor está aberto.",
  );
}
