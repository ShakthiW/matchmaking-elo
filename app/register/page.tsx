import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RegisterForm } from "@/components/auth/register-form";
import { BrandMark } from "@/components/ui/brand-mark";

export const metadata: Metadata = {
  title: "Create Account",
};

async function RegisterFormSection({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ next?: string }>;
}) {
  const { next } = await searchParamsPromise;
  const nextPath = next && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  return <RegisterForm nextPath={nextPath} />;
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <div className="w-full max-w-lg mx-auto py-4 sm:py-8 space-y-4">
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
              Create your player ID
            </h1>
            <p className="text-xs text-hero-muted">
              Everyone starts at a 1,200 rating across Badminton, Padel, Pickleball &amp; Tennis.
            </p>
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <Suspense fallback={<RegisterForm />}>
            <RegisterFormSection searchParamsPromise={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
