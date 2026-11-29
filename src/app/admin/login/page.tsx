import type { Metadata } from "next";
import { Suspense } from "react";
import { EMAIL_ENABLED } from "@/lib/email";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Entrar al panel",
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="grid min-h-screen place-items-center bg-soft px-6">
      <Suspense>
        <LoginForm localHint={!EMAIL_ENABLED} />
      </Suspense>
    </main>
  );
}
