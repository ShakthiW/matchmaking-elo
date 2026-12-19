import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { BrandMark } from "@/components/ui/brand-mark";

export const metadata: Metadata = {
  title: "Sign In",
};

async function LoginFormSection({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ next?: string; expired?: string }>;
}) {
  const sp = await searchParamsPromise;
  const nextPath =
    sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//")
      ? sp.next
      : undefined;
  const sessionExpired = sp.expired === "1";

  return <LoginForm nextPath={nextPath} sessionExpired={sessionExpired} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; expired?: string }>;
}) {
  return (
    <div className="w-full max-w-md mx-auto py-4 sm:py-8 space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Fiero</span>
      </Link>
      <div className="rally-card rounded-3xl overflow-hidden">
        <div className="rally-hero p-6 flex items-center gap-3.5">
          <BrandMark size="lg" />
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-volt">
              FIERO · PLAYERS ONLY
            </p>
            <h1 className="text-2xl font-black tracking-tight text-hero-fg">
              Welcome back
            </h1>
            <p className="text-xs text-hero-muted">
              Sign in to access Colombo courts, clubs, knockouts &amp; Elo rankings.
            </p>
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <Suspense fallback={<LoginForm />}>
            <LoginFormSection searchParamsPromise={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
