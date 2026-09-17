import "server-only";

/**
 * Validação central de ambiente.
 * Nunca registra nem inclui valores de variáveis — apenas nomes e mensagens.
 */

export type EnvIssueLevel = "critical" | "feature" | "optional";

export type EnvIssue = {
  level: EnvIssueLevel;
  key: string;
  message: string;
};

export type EnvReport = {
  nodeEnv: string;
  issues: EnvIssue[];
};

const AUTH_SECRET_PLACEHOLDERS = new Set([
  "generate-a-long-random-secret",
  "changeme",
  "secret",
]);

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

function readTrimmed(key: string): string {
  return process.env[key]?.trim() ?? "";
}

function isPresent(key: string): boolean {
  return readTrimmed(key).length > 0;
}

function parseUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function isLoopbackHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

function publicAppUrl(): string {
  return readTrimmed("NEXT_PUBLIC_APP_URL") || readTrimmed("AUTH_URL");
}

function isPublicDeployment(): boolean {
  if (!isProduction()) return false;
  const url = parseUrl(publicAppUrl());
  if (!url) return false;
  return !isLoopbackHost(url.hostname);
}

function collectIssues(): EnvIssue[] {
  const issues: EnvIssue[] = [];
  const production = isProduction();
  const publicDeploy = isPublicDeployment();

  if (!isPresent("DATABASE_URL")) {
    issues.push({
      level: "critical",
      key: "DATABASE_URL",
      message: "obrigatória — Prisma usa esta URL como única fonte do PostgreSQL.",
    });
  } else {
    const dbUrl = readTrimmed("DATABASE_URL").toLowerCase();
    if (!dbUrl.startsWith("postgres://") && !dbUrl.startsWith("postgresql://")) {
      issues.push({
        level: production ? "critical" : "feature",
        key: "DATABASE_URL",
        message: "deve apontar para PostgreSQL (postgresql:// ou postgres://).",
      });
    }
  }

  if (!isPresent("AUTH_SECRET")) {
    issues.push({
      level: production ? "critical" : "feature",
      key: "AUTH_SECRET",
      message: "obrigatória para sessões Auth.js. Gere um valor aleatório longo.",
    });
  } else {
    const secret = readTrimmed("AUTH_SECRET");
    if (AUTH_SECRET_PLACEHOLDERS.has(secret) || secret.length < 16) {
      issues.push({
        level: publicDeploy ? "critical" : "optional",
        key: "AUTH_SECRET",
        message:
          "parece um placeholder ou é curto demais. Use um segredo novo, exclusivo de produção.",
      });
    }
  }

  const appUrl = readTrimmed("NEXT_PUBLIC_APP_URL");
  const authUrl = readTrimmed("AUTH_URL");

  if (production && !appUrl && !authUrl) {
    issues.push({
      level: "critical",
      key: "NEXT_PUBLIC_APP_URL",
      message: "defina NEXT_PUBLIC_APP_URL e AUTH_URL com a URL pública da aplicação.",
    });
  }

  if (appUrl) {
    const parsed = parseUrl(appUrl);
    if (!parsed) {
      issues.push({
        level: production ? "critical" : "feature",
        key: "NEXT_PUBLIC_APP_URL",
        message: "não é uma URL absoluta válida.",
      });
    }
  }

  if (authUrl) {
    const parsed = parseUrl(authUrl);
    if (!parsed) {
      issues.push({
        level: production ? "critical" : "feature",
        key: "AUTH_URL",
        message: "não é uma URL absoluta válida.",
      });
    }
  }

  if (appUrl && authUrl) {
    const a = parseUrl(appUrl);
    const b = parseUrl(authUrl);
    if (a && b && a.origin !== b.origin) {
      issues.push({
        level: production ? "critical" : "optional",
        key: "AUTH_URL",
        message: "AUTH_URL e NEXT_PUBLIC_APP_URL devem ter o mesmo origin.",
      });
    }
  }

  const resolved = publicAppUrl();
  if (publicDeploy) {
    const parsed = parseUrl(resolved);
    if (parsed && parsed.protocol !== "https:") {
      issues.push({
        level: "critical",
        key: "NEXT_PUBLIC_APP_URL",
        message: "deploy público exige HTTPS em NEXT_PUBLIC_APP_URL / AUTH_URL.",
      });
    }
  }

  const storageDriver = (readTrimmed("STORAGE_DRIVER") || "local").toLowerCase();
  if (storageDriver !== "local") {
    issues.push({
      level: "critical",
      key: "STORAGE_DRIVER",
      message: `driver "${storageDriver}" não está implementado. Use local até existir provider persistente configurado.`,
    });
  } else if (production && publicDeploy && !isPresent("LOCAL_STORAGE_ROOT")) {
    issues.push({
      level: "optional",
      key: "LOCAL_STORAGE_ROOT",
      message:
        "ausente — o driver local grava em disco. Monte um volume persistente e aponte LOCAL_STORAGE_ROOT para esse caminho.",
    });
  }

  if (production && readTrimmed("ALLOW_DEMO_LOGIN") === "true") {
    issues.push({
      level: publicDeploy ? "critical" : "optional",
      key: "ALLOW_DEMO_LOGIN",
      message:
        "não deve ser true em produção pública — /demo não cria sessão e redireciona para a demonstração pública.",
    });
  }

  const stripeKey = readTrimmed("STRIPE_SECRET_KEY");
  const webhookSecret = readTrimmed("STRIPE_WEBHOOK_SECRET");
  const priceProfessional = readTrimmed("STRIPE_PRICE_PROFESSIONAL");
  const priceBusiness = readTrimmed("STRIPE_PRICE_BUSINESS");
  const stripeConfigured = Boolean(stripeKey);

  if (!stripeConfigured) {
    if (webhookSecret || priceProfessional || priceBusiness) {
      issues.push({
        level: "feature",
        key: "STRIPE_SECRET_KEY",
        message:
          "parcialmente configurado — Price IDs ou webhook sem STRIPE_SECRET_KEY. Checkout permanece desabilitado até completar o conjunto.",
      });
    } else {
      issues.push({
        level: "optional",
        key: "STRIPE_SECRET_KEY",
        message: "ausente — billing permanece desabilitado até configurar Stripe (esperado).",
      });
    }
  } else {
    if (production && publicDeploy && stripeKey.startsWith("sk_test_")) {
      issues.push({
        level: "critical",
        key: "STRIPE_SECRET_KEY",
        message: "produção pública exige chave Live (sk_live_). Não misture Test e Live.",
      });
    }
    if (!production && stripeKey.startsWith("sk_live_")) {
      issues.push({
        level: "critical",
        key: "STRIPE_SECRET_KEY",
        message: "chave Live detectada fora de produção. Use sk_test_ em desenvolvimento.",
      });
    }
    if (!webhookSecret) {
      issues.push({
        level: "feature",
        key: "STRIPE_WEBHOOK_SECRET",
        message: "necessário para validar POST /api/stripe/webhook quando Stripe está ativo.",
      });
    }
    if (!priceProfessional) {
      issues.push({
        level: "feature",
        key: "STRIPE_PRICE_PROFESSIONAL",
        message: "necessário para checkout do plano Profissional.",
      });
    }
    if (!priceBusiness) {
      issues.push({
        level: "feature",
        key: "STRIPE_PRICE_BUSINESS",
        message: "necessário para checkout do plano Business.",
      });
    }
  }

  if (!isPresent("RESEND_API_KEY")) {
    issues.push({
      level: "optional",
      key: "RESEND_API_KEY",
      message: "ausente — e-mail transacional usa fallback de desenvolvimento, se houver.",
    });
  }

  return issues;
}

export function inspectEnvironment(): EnvReport {
  return {
    nodeEnv: process.env.NODE_ENV ?? "undefined",
    issues: collectIssues(),
  };
}

function formatIssues(issues: EnvIssue[]): string {
  return issues
    .map((issue) => `[${issue.level}] ${issue.key}: ${issue.message}`)
    .join("\n");
}

/**
 * Aplica validação no boot do servidor Node.
 * Desenvolvimento: só registra avisos.
 * Produção (runtime): aborta em problemas críticos.
 * `next build`: não exige HTTPS (permite pré-produção local).
 */
export function assertEnvironment(): EnvReport {
  const report = inspectEnvironment();
  const production = isProduction();
  const build = isBuildPhase();

  const optional = report.issues.filter((issue) => issue.level === "optional");
  const feature = report.issues.filter((issue) => issue.level === "feature");
  const critical = report.issues.filter((issue) => issue.level === "critical");

  if (optional.length > 0) {
    console.warn("[env] configuração opcional:\n" + formatIssues(optional));
  }
  if (feature.length > 0) {
    console.warn("[env] recurso parcialmente configurado:\n" + formatIssues(feature));
  }

  const shouldAbort = production && !build && critical.length > 0;
  if (critical.length > 0) {
    const text = "[env] configuração inválida:\n" + formatIssues(critical);
    if (shouldAbort) {
      console.error(text);
      throw new Error(
        "Ambiente de produção inválido. Verifique as variáveis listadas em [env] (valores não são exibidos).",
      );
    }
    if (production) {
      console.warn(text + "\n[env] avisos críticos ignorados durante o build.");
    } else {
      console.warn(text);
    }
  }

  return report;
}
