import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar al panel", robots: { index: false } };

export default function Page() {
  return (
    <main className="grid min-h-screen place-items-center bg-soft px-6">
      <LoginForm />
    </main>
  );
}
