import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { BrandMark } from "@/components/ui/brand-mark";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto py-4 sm:py-8">
      <div className="rally-card rounded-3xl overflow-hidden">
        <div className="rally-hero p-6 flex items-center gap-3.5">
          <BrandMark size="lg" />
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-volt">
              FIERO
            </p>
            <h1 className="text-2xl font-black tracking-tight text-hero-fg">
              Welcome back
            </h1>
            <p className="text-xs text-hero-muted">
              Sign in to challenge Colombo players &amp; climb the Elo ladder.
            </p>
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
