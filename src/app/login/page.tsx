"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCafeStore } from "@/store";
import { demoStaffCredentials } from "@/data/auth.data";

function getRoleHome(role: "admin" | "server") {
  return role === "admin" ? "/admin" : "/service";
}

export default function LoginPage() {
  const router = useRouter();
  const authStatus = useCafeStore((state) => state.authStatus);
  const authUser = useCafeStore((state) => state.authUser);
  const authError = useCafeStore((state) => state.authError);
  const checkSession = useCafeStore((state) => state.checkSession);
  const signIn = useCafeStore((state) => state.signIn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (authStatus === "checking") void checkSession();
  }, [authStatus, checkSession]);

  useEffect(() => {
    if (authStatus === "authenticated" && authUser) {
      router.replace(getRoleHome(authUser.role));
    }
  }, [authStatus, authUser, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const user = await signIn(email.trim(), password);
      router.replace(getRoleHome(user.role));
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "La connexion a échoué.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-[#FCF8F2] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-[#E8DCCB] bg-white p-6 shadow-[0_24px_70px_-35px_rgba(12,61,33,0.45)] sm:p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0C3D21] text-[#FCE08B]">
            <Utensils size={25} aria-hidden="true" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A36D13]">Café Chic</p>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">Connexion du personnel</h1>
          <p className="mt-2 text-sm text-gray-500">Connectez-vous avec votre compte administrateur ou serveur.</p>
        </div>

        {authStatus === "unavailable" && authError && (
          <p role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Le service de connexion n’est pas encore disponible : {authError}
          </p>
        )}
        {error && (
          <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </p>
        )}

        {!process.env.NEXT_PUBLIC_API_URL && (
          <aside className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <p className="font-semibold">Accès temporaire de démonstration</p>
            <ul className="mt-2 space-y-1">
              {demoStaffCredentials.map(({ email: demoEmail, password: demoPassword, user }) => (
                <li key={user.id}>
                  {user.role === "admin" ? "Admin" : "Service"} : <code>{demoEmail}</code> / <code>{demoPassword}</code>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-amber-800">Ces comptes locaux ne sécurisent pas l’application. Configurez l’API avant la mise en production.</p>
          </aside>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-2 text-sm font-medium text-gray-700">
            Adresse e-mail
            <Input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
            />
          </label>
          <label className="block space-y-2 text-sm font-medium text-gray-700">
            Mot de passe
            <Input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
            />
          </label>
          <Button
            type="submit"
            disabled={isSubmitting || !email || !password}
            className="h-11 w-full bg-[#0C3D21] font-semibold text-white hover:bg-[#072B17]"
          >
            <LockKeyhole size={17} />
            {isSubmitting ? "Connexion…" : "Se connecter"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs leading-5 text-gray-500">
          L’accès client ne nécessite pas de compte. Votre rôle est déterminé par le serveur après authentification.
        </p>
      </section>
    </main>
  );
}
