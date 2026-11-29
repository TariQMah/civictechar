"use client";

import Script from "next/script";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Anti-spam de Cloudflare. Si no hay clave configurada no muestra nada.
 * Va dentro del <form>: el widget agrega el campo `cf-turnstile-response`.
 */
export function Turnstile() {
  if (!SITE_KEY) return null;
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        async
        defer
      />
      <div
        className="cf-turnstile"
        data-sitekey={SITE_KEY}
        data-language="es"
      />
    </>
  );
}

export function turnstileToken(form: HTMLFormElement) {
  return (
    (new FormData(form).get("cf-turnstile-response") as string | null) ?? ""
  );
}
