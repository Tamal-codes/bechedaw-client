import type { Metadata } from "next";
import { Suspense } from "react";
import AuthGuestGuard from "@/components/auth/AuthGuestGuard";
import RegisterForm from "@/components/auth/RegisterForm";
import AuthShell, { AuthFormSkeleton } from "@/components/auth/AuthShell";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import type { AuthIntent } from "@/lib/auth-validation";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create a Bechedaw.com account to buy pre-loved goods or register as a seller.",
};

type RegisterPageProps = {
  searchParams: Promise<{ role?: string | string[] }>;
};

async function RegisterEntry({
  searchParams,
}: Pick<RegisterPageProps, "searchParams">) {
  const params = await searchParams;
  const role = Array.isArray(params.role) ? params.role[0] : params.role;
  const initialRole: AuthIntent =
    role === "seller" || role === "sell" ? "sell" : "buy";

  return <RegisterForm initialRole={initialRole} />;
}

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <AuthShell variant="register">
          <AuthGuestGuard>
            <Suspense fallback={<AuthFormSkeleton />}>
              <RegisterEntry searchParams={searchParams} />
            </Suspense>
          </AuthGuestGuard>
        </AuthShell>
      </main>
      <Footer />
    </>
  );
}
