import type { Metadata } from "next";
import AuthGuestGuard from "@/components/auth/AuthGuestGuard";
import LoginForm from "@/components/auth/LoginForm";
import AuthShell from "@/components/auth/AuthShell";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to your Bechedaw.com account to manage orders, saved finds and seller tools.",
};

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <AuthShell variant="login">
          <AuthGuestGuard>
            <LoginForm />
          </AuthGuestGuard>
        </AuthShell>
      </main>
      <Footer />
    </>
  );
}
