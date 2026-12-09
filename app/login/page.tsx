"use client";

import { useState, type FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Check, Circle } from "lucide-react";
import {
  formatCpf,
  useAuth,
  validatePasswordRules,
} from "@/context/AuthContext";

type AuthTab = "login" | "register";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register } = useAuth();

  const redirectTo = searchParams.get("redirect") || "/cart";

  const [activeTab, setActiveTab] = useState<AuthTab>("login");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [registerName, setRegisterName] = useState("");
  const [registerCpf, setRegisterCpf] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showInlinePasswordMismatch, setShowInlinePasswordMismatch] =
    useState(false);

  const passwordRules = validatePasswordRules(registerPassword);

  const ruleItems = [
    { key: "minLength", label: "Mínimo de 8 caracteres", valid: passwordRules.minLength },
    { key: "uppercase", label: "Pelo menos 1 letra maiúscula (A–Z)", valid: passwordRules.hasUppercase },
    { key: "lowercase", label: "Pelo menos 1 letra minúscula (a–z)", valid: passwordRules.hasLowercase },
    { key: "number", label: "Pelo menos 1 número (0–9)", valid: passwordRules.hasNumber },
    { key: "special", label: "Pelo menos 1 caractere especial (ex.: @, #, !)", valid: passwordRules.hasSpecialChar },
  ];

  function handleTabChange(tab: AuthTab) {
    setActiveTab(tab);
    setErrorMessage(null);
    setShowInlinePasswordMismatch(false);
  }

  function handleLoginSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    const result = login(loginEmail, loginPassword);

    if (!result.success) {
      setErrorMessage(result.message);
      return;
    }

    router.push(redirectTo);
  }

  function handleRegisterSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setShowInlinePasswordMismatch(false);

    if (registerPassword !== confirmPassword) {
      setShowInlinePasswordMismatch(true);
      setErrorMessage(
        "as senhas não coincidem. Digite a mesma senha nos dois campos."
      );
      return;
    }

    const result = register(
      registerName,
      registerCpf,
      registerEmail,
      registerPassword,
      confirmPassword
    );

    if (!result.success) {
      setErrorMessage(result.message);
      return;
    }

    router.push(redirectTo);
  }

  return (
    <main className="flex-1 bg-[#FAF8F8] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-zinc-200/80 shadow-sm p-6 sm:p-8">
        <div className="grid grid-cols-2 border-b border-zinc-200 mb-6">
          <button
            type="button"
            onClick={() => handleTabChange("login")}
            className={`pb-3 text-xs font-bold tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
              activeTab === "login"
                ? "border-[#D31A38] text-zinc-900"
                : "border-transparent text-zinc-500 hover:text-zinc-800"
            }`}
          >
            Entrar
          </button>

          <button
            type="button"
            onClick={() => handleTabChange("register")}
            className={`pb-3 text-xs font-bold tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
              activeTab === "register"
                ? "border-[#D31A38] text-zinc-900"
                : "border-transparent text-zinc-500 hover:text-zinc-800"
            }`}
          >
            Criar conta
          </button>
        </div>

        {activeTab === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
              >
                E-mail
              </label>
              <input
                id="login-email"
                type="email"
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Digite seu e-mail"
                autoComplete="email"
                className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
              >
                Senha
              </label>
              <input
                id="login-password"
                type="password"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-lg bg-[#FCE8EC] px-3.5 py-3 text-xs text-[#B91C3C] font-medium"
              >
                <AlertCircle size={16} className="shrink-0 text-[#D31A38]" />
                <span>
                  <strong className="font-bold">Erro:</strong> {errorMessage}
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#C81633] hover:bg-[#AD122C] text-white text-xs font-bold tracking-wider uppercase py-3.5 transition-colors cursor-pointer"
            >
              Entrar
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="register-name"
                className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
              >
                Nome completo
              </label>
              <input
                id="register-name"
                type="text"
                value={registerName}
                onChange={(e) => {
                  setRegisterName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Digite seu nome completo"
                autoComplete="name"
                className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="register-cpf"
                className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
              >
                CPF
              </label>
              <input
                id="register-cpf"
                type="text"
                inputMode="numeric"
                value={registerCpf}
                onChange={(e) => {
                  setRegisterCpf(formatCpf(e.target.value));
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="000.000.000-00"
                className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
              >
                E-mail
              </label>
              <input
                id="register-email"
                type="email"
                value={registerEmail}
                onChange={(e) => {
                  setRegisterEmail(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Digite seu e-mail"
                autoComplete="email"
                className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
              >
                Senha
              </label>
              <input
                id="register-password"
                type="password"
                value={registerPassword}
                onChange={(e) => {
                  setRegisterPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                  if (showInlinePasswordMismatch)
                    setShowInlinePasswordMismatch(false);
                }}
                placeholder="Crie uma senha forte"
                autoComplete="new-password"
                className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
              />

              <ul className="mt-2.5 space-y-1 bg-zinc-50 border border-zinc-200/70 rounded-lg p-3">
                {ruleItems.map((rule) => (
                  <li
                    key={rule.key}
                    className={`flex items-center gap-2 text-[11px] font-medium transition-colors ${
                      rule.valid ? "text-emerald-700" : "text-zinc-500"
                    }`}
                  >
                    {rule.valid ? (
                      <Check size={13} className="shrink-0 text-emerald-600" />
                    ) : (
                      <Circle size={11} className="shrink-0 text-zinc-400" />
                    )}
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
              >
                Confirmar senha
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                  if (showInlinePasswordMismatch)
                    setShowInlinePasswordMismatch(false);
                }}
                placeholder="Repita a senha"
                autoComplete="new-password"
                className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
              />

              {showInlinePasswordMismatch && (
                <p className="mt-1.5 text-xs font-medium text-[#C81633]">
                  As senhas não coincidem.
                </p>
              )}
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg bg-[#FCE8EC] px-3.5 py-3 text-xs text-[#B91C3C] font-medium"
              >
                <AlertCircle
                  size={16}
                  className="shrink-0 text-[#D31A38] mt-0.5"
                />
                <span>
                  <strong className="font-bold">Erro:</strong> {errorMessage}
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#C81633] hover:bg-[#AD122C] text-white text-xs font-bold tracking-wider uppercase py-3.5 transition-colors cursor-pointer"
            >
              Criar conta
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-[#FAF8F8] flex items-center justify-center p-8 text-sm text-zinc-500">
          Carregando...
        </main>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}