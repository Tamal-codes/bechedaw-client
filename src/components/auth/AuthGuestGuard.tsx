"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AuthFormSkeleton } from "@/components/auth/AuthShell";
import { getDashboardPath } from "@/lib/auth-api";
import { useSession } from "@/lib/auth-client";

type AuthGuestGuardProps = {
  children: ReactNode;
};

export default function AuthGuestGuard({ children }: AuthGuestGuardProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isAuthenticated = Boolean(session?.user);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(getDashboardPath(session.user));
    }
  }, [isPending, session, router]);

  if (isPending || isAuthenticated) {
    return <AuthFormSkeleton />;
  }

  return <>{children}</>;
}
