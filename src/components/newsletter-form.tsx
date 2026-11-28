"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { subscribeNewsletter } from "@/app/actions";
import { Turnstile, turnstileToken } from "./turnstile";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  if (done)
    return (
      <div className="flex min-w-0 flex-[0_1_380px] flex-col gap-3 rounded-3xl bg-white p-7">
        <p role="status" className="m-0 font-display text-xl font-bold">
          ¡Listo! El mes que viene te llega el próximo.
        </p>
      </div>
    );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const token = turnstileToken(e.currentTarget);
        start(async () => {
          const r = await subscribeNewsletter(email, token);
          if (r.ok) setDone(true);
          else setError(r.error);
        });
      }}
      className="flex min-w-0 flex-[0_1_380px] flex-col gap-3 rounded-3xl bg-white p-7"
    >
      <label className="flex flex-col gap-2 text-[15px] font-semibold text-ink">
        Un proyecto por mes, en tu mail
        <span className="text-sm font-normal text-muted">
          Sin spam. Cortás cuando quieras.{" "}
          <Link href="/legales#privacidad" className="text-muted">
            Privacidad
          </Link>
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="vos@mail.com"
          className="field !min-h-12 font-normal"
        />
      </label>
      <Turnstile />
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 cursor-pointer rounded-full border-0 bg-accent text-[15px] font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Suscribiendo…" : "Suscribirme"}
      </button>
      {error && (
        <span role="alert" className="text-sm text-[#991b1b]">
          {error}
        </span>
      )}
    </form>
  );
}
