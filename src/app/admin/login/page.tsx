import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin/dashboard");
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <div className="on-dark relative hidden bg-brand-700 lg:block">
        <Image src="/brand/office.jpg" alt="" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-brand-900/70" />
        <Image src="/brand/logo-white.png" alt="Akshar Consultancy" width={839} height={320} sizes="300px" className="absolute top-12 left-12 w-56" />
      </div>
      <div className="grid place-content-center px-6 py-16">
        <div className="w-[min(24rem,calc(100vw-3rem))]">
          <Image src="/brand/logo.png" alt="Akshar Consultancy" width={839} height={320} sizes="200px" className="mb-12 w-40 lg:hidden" />
          <h1 className="text-[2rem] tracking-[-0.035em]">Sign in to the admin panel</h1>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
