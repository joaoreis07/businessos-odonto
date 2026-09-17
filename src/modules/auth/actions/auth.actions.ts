"use server";

import { ZodError } from "zod";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/shared/lib/auth";
import { loginSchema, registerSchema } from "../schemas/auth.schemas";
import { registerClinic } from "../services/auth.service";

export type AuthActionResult =
  | { success: true; message?: string; requiresLogin?: boolean }
  | { success: false; error: string };

function publicAuthError(error: unknown, fallback: string) {
  if (error instanceof ZodError) return error.issues[0]?.message ?? "Dados inválidos";
  if (error instanceof Error && error.message === "Este e-mail já está em uso") {
    return error.message;
  }
  return fallback;
}

function isFailedSignIn(result: unknown): boolean {
  if (typeof result !== "string") return true;
  return result.includes("/login") || result.includes("error=");
}

async function signInWithCredentials(
  email: string,
  password: string,
  invalidMessage: string,
): Promise<AuthActionResult> {
  try {
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (isFailedSignIn(result)) {
      return { success: false, error: invalidMessage };
    }

    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: invalidMessage };
    }
    return {
      success: false,
      error: invalidMessage,
    };
  }
}

export async function loginAction(input: unknown): Promise<AuthActionResult> {
  try {
    const data = loginSchema.parse(input);
    return signInWithCredentials(
      data.email,
      data.password,
      "E-mail ou senha inválidos",
    );
  } catch (error) {
    return {
      success: false,
      error: publicAuthError(error, "Não foi possível entrar"),
    };
  }
}

export async function registerAction(input: unknown): Promise<AuthActionResult> {
  try {
    const data = registerSchema.parse(input);
    await registerClinic(data);
    const signedIn = await signInWithCredentials(
      data.email,
      data.password,
      "Conta criada, mas não foi possível entrar automaticamente.",
    );
    if (!signedIn.success) {
      return {
        success: true,
        requiresLogin: true,
        message: "Clínica criada. Entre com o mesmo e-mail e senha.",
      };
    }
    return { success: true, message: "Clínica criada. Vamos organizar o primeiro acesso." };
  } catch (error) {
    return {
      success: false,
      error: publicAuthError(error, "Não foi possível criar a clínica. Tente novamente."),
    };
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
