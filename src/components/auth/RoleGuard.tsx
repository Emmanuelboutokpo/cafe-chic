"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCafeStore } from "@/store";
import type { AppRole } from "@/types/cafe";
import { Button } from "@/components/ui/button";

export function RoleGuard({
  role,
  children,
}: {
  role: AppRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const authStatus = useCafeStore((state) => state.authStatus);
  const authUser = useCafeStore((state) => state.authUser);
  const authError = useCafeStore((state) => state.authError);
  const checkSession = useCafeStore((state) => state.checkSession);

  useEffect(() => {
    if (authStatus === "checking") {
      void checkSession();
      return;
    }
    if (authStatus === "unauthenticated") {
      router.replace("/login");
      return;
    }
    if (authStatus === "authenticated" && authUser && authUser.role !== role) {
      router.replace(authUser.role === "admin" ? "/admin" : "/service");
    }
  }, [authStatus, authUser, checkSession, role, router]);

  if (authStatus === "authenticated" && authUser?.role === role) return children;

  if (authStatus === "unavailable") {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#FCF8F2] p-6">
        <section className="w-full max-w-lg rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">Connexion au service indisponible</h1>
          <p className="mt-2 text-sm text-gray-600">
            {authError ?? "Impossible de vérifier votre session auprès du serveur."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button type="button" variant="outline" onClick={() => void checkSession()}>
              Réessayer
            </Button>
            <Button asChild className="bg-[#0C3D21] text-white hover:bg-[#072B17]">
              <Link href="/login">Aller à la connexion</Link>
            </Button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-[#FCF8F2]">
      <p role="status" className="text-sm font-medium text-gray-600">Vérification de la session…</p>
    </main>
  );
}