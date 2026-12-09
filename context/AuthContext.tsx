"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type User = {
  id: string;
  name: string;
  email: string;
  cpf: string;
};

type AuthResult = {
  success: boolean;
  message: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  login: (email: string, password: string) => AuthResult;
  register: (
    name: string,
    cpf: string,
    email: string,
    password: string,
    confirmPassword: string
  ) => AuthResult;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

const SESSION_STORAGE_KEY = "borahae_session";
const USERS_STORAGE_KEY = "borahae_users";

const DEFAULT_EXAMPLE_USER = {
  id: "user-ana-exemplo",
  name: "Ana Souza",
  email: "ana@exemplo.com",
  cpf: "12345678901",
  password: "armys2026",
};

export function validatePasswordRules(password: string) {
  return {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[^A-Za-z0-9]/.test(password),
  };
}

export function formatCpf(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        if (parsed && typeof parsed.id === "string") {
          setUser({
            id: parsed.id,
            name: parsed.name ?? "",
            email: parsed.email ?? "",
            cpf: typeof parsed.cpf === "string" ? parsed.cpf : "",
          });
        }
      }
    } catch {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  function getStoredUsers() {
    try {
      const raw = localStorage.getItem(USERS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function login(email: string, password: string): AuthResult {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return {
        success: false,
        message: "Preencha e-mail e senha para entrar.",
      };
    }

    const registeredUsers = getStoredUsers();
    const allUsers = [DEFAULT_EXAMPLE_USER, ...registeredUsers];

    const matchedUser = allUsers.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    if (!matchedUser) {
      return {
        success: false,
        message: "e-mail ou senha incorretos.",
      };
    }

    const sessionUser: User = {
      id: matchedUser.id,
      name: matchedUser.name,
      email: matchedUser.email,
      cpf: matchedUser.cpf ?? "",
    };

    setUser(sessionUser);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));

    return {
      success: true,
      message: `Bem-vindo(a), ${sessionUser.name}!`,
    };
  }

  function register(
    name: string,
    cpf: string,
    email: string,
    password: string,
    confirmPassword: string
  ): AuthResult {
    const trimmedName = name.trim();
    const cpfDigits = cpf.replace(/\D/g, "");
    const normalizedEmail = email.trim().toLowerCase();

    if (
      !trimmedName ||
      !cpfDigits ||
      !normalizedEmail ||
      !password ||
      !confirmPassword
    ) {
      return {
        success: false,
        message: "Preencha todos os campos para criar sua conta.",
      };
    }

    if (cpfDigits.length !== 11) {
      return {
        success: false,
        message: "o CPF precisa ter 11 dígitos.",
      };
    }

    const rules = validatePasswordRules(password);
    const missingRules: string[] = [];

    if (!rules.minLength) missingRules.push("pelo menos 8 caracteres");
    if (!rules.hasUppercase) missingRules.push("1 letra maiúscula");
    if (!rules.hasLowercase) missingRules.push("1 letra minúscula");
    if (!rules.hasNumber) missingRules.push("1 número");
    if (!rules.hasSpecialChar) missingRules.push("1 caractere especial");

    if (missingRules.length > 0) {
      return {
        success: false,
        message: `A senha precisa conter: ${missingRules.join(", ")}.`,
      };
    }

    if (password !== confirmPassword) {
      return {
        success: false,
        message: "as senhas não coincidem. Digite a mesma senha nos dois campos.",
      };
    }

    const registeredUsers = getStoredUsers();
    const allUsers = [DEFAULT_EXAMPLE_USER, ...registeredUsers];

    const emailAlreadyExists = allUsers.some(
      (u: { email: string }) => u.email.toLowerCase() === normalizedEmail
    );

    if (emailAlreadyExists) {
      return {
        success: false,
        message: "Este e-mail já está cadastrado.",
      };
    }

    const cpfAlreadyExists = allUsers.some(
      (u: { cpf?: string }) => (u.cpf ?? "").replace(/\D/g, "") === cpfDigits
    );

    if (cpfAlreadyExists) {
      return {
        success: false,
        message: "Este CPF já está cadastrado em outra conta.",
      };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: trimmedName,
      cpf: cpfDigits,
      email: normalizedEmail,
      password,
    };

    localStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify([...registeredUsers, newUser])
    );

    const sessionUser: User = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      cpf: newUser.cpf,
    };

    setUser(sessionUser);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));

    return {
      success: true,
      message: "Conta criada com sucesso!",
    };
  }

  function logout() {
    setUser(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isHydrated,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }

  return context;
}