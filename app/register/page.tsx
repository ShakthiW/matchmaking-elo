import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import { BrandMark } from "@/components/ui/brand-mark";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <div className="w-full max-w-lg mx-auto py-4 sm:py-8">
      <div className="rally-card rounded-3xl overflow-hidden">
        <div className="rally-hero p-6 flex items-center gap-3.5">
          <BrandMark size="lg" />
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-volt">
              FIERO · PLAYERS ONLY · 18+
            </p>
            <h1 className="text-2xl font-black tracking-tight text-hero-fg">
              Create your player ID
            </h1>
            <p className="text-xs text-hero-muted">
              Everyone starts at 1,200 Elo across Badminton, Padel, Pickleball &amp; Tennis.
            </p>
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
