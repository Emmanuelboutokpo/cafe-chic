"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCafeStore } from "@/store";

export function LogoutButton({
  children,
  className,
  title,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  const router = useRouter();
  const signOut = useCafeStore((state) => state.signOut);
  const [error, setError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setError("");
    setIsSigningOut(true);
    try {
      await signOut();
      router.replace("/login");
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : "La déconnexion a échoué.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        title={title}
        disabled={isSigningOut}
        onClick={handleSignOut}
        className={className}
      >
        {children}
      </Button>
      {error && <p role="alert" className="mt-2 text-xs text-rose-200">{error}</p>}
    </div>
  );
}
