import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DEMO, db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Baja del newsletter",
  robots: { index: false },
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Unsubscribe({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  let ok = DEMO;
  if (!DEMO && UUID_RE.test(token)) {
    const [row] =
      await db()`select unsubscribe_newsletter(${token}::uuid) as ok`;
    ok = row.ok;
  }
  return ok ? (
    <>
      <h1 className="font-display text-5xl font-bold tracking-[-0.035em]">
        Listo, te dimos de baja
      </h1>
      <p className="mt-4 text-lg text-muted">
        No te vamos a mandar más mails. Si fue sin querer, podés volver a
        suscribirte desde la home.
      </p>
    </>
  ) : (
    <>
      <h1 className="font-display text-5xl font-bold tracking-[-0.035em]">
        Ese link no funciona
      </h1>
      <p className="mt-4 text-lg text-muted">
        Puede que ya te hayas dado de baja. Si seguís recibiendo mails,
        escribinos a hola@civictech.ar.
      </p>
    </>
  );
}

export default function Page(props: PageProps<"/newsletter/baja">) {
  return (
    <div className="min-h-screen bg-white text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-[720px] px-8 pt-[110px] pb-[140px]">
        <Suspense fallback={<p className="text-muted">Procesando…</p>}>
          <Unsubscribe
            searchParams={props.searchParams as Promise<{ token?: string }>}
          />
        </Suspense>
        <Link
          href="/"
          className="mt-10 inline-flex rounded-full bg-ink px-6 py-[15px] font-semibold text-white no-underline hover:text-white"
        >
          Volver al mapa
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
