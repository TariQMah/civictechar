import type { Metadata } from "next";
import { Kicker } from "@/components/brand";
import { CookiePrefs } from "@/components/cookie-prefs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getDict, isLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/legales">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.legalesTitle,
    description: t.meta.legalesDescription,
    path: "/legales",
  });
}

// TODO antes de publicar: completar nombre y domicilio (marcados en amarillo) y hacerlo revisar por un abogado.

/** La cookie de sesión de GA4 se llama _ga_ seguido del ID de la propiedad sin el "G-". */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const GA_COOKIE = GA_ID ? `_ga_${GA_ID.replace(/^G-/, "")}` : "_ga_*";
export default async function Page({ params }: PageProps<"/[lang]/legales">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const l = getDict(lang).legal;
  return (
    <div className="min-h-screen bg-surface text-ink">
      <SiteHeader lang={lang} />
      <main className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{l.kicker}</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,60px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {l.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {l.intro}
        </p>
        <p className="mt-4 text-[15px] text-muted">{l.updated}</p>

        {l.spanishOnly && (
          <p
            role="note"
            className="mt-6 max-w-[64ch] rounded-2xl bg-soft px-5 py-4 text-[15px] leading-[1.6] text-body"
          >
            {l.spanishOnly}
          </p>
        )}

        <div className="legal mt-20 flex flex-col items-start gap-24 min-[900px]:flex-row">
          <nav
            aria-label="En esta página"
            className="flex w-full flex-none flex-col gap-1 text-[15px] min-[900px]:sticky min-[900px]:top-8 min-[900px]:w-55"
          >
            <span className="mb-2 text-[13px] font-semibold text-muted">
              {l.onThisPage}
            </span>
            {[
              ["#privacidad", l.privacy],
              ["#cookies", l.cookies],
              ["#terminos", l.terms],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-xl bg-soft px-3.5 py-2.5 font-medium no-underline"
              >
                {label}
              </a>
            ))}
          </nav>
          <div lang="es" className="min-w-0 flex-[1_1_640px]">
            <section id="privacidad" aria-labelledby="h-priv">
              <h2
                id="h-priv"
                style={{
                  margin: "0",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: "700",
                  fontSize: "40px",
                  letterSpacing: "-0.03em",
                  lineHeight: "1.05",
                }}
              >
                Política de privacidad
              </h2>
              <p style={{ marginTop: "20px" }}>
                Juntamos pocos datos, solo para que el mapa funcione y para
                entender qué partes sirven. No vendemos datos ni los usamos para
                publicidad.
              </p>

              <h3>Quién es responsable</h3>
              <p>
                civictech.ar es una iniciativa de{" "}
                <span className="lg-ph">Nombre y apellido</span>, con domicilio
                en <span className="lg-ph">Domicilio</span>, ciudad de Santa Fe.
                Para cualquier tema de datos: <strong>hola@civictech.ar</strong>
                .
              </p>

              <h3>Qué datos juntamos</h3>
              <ul>
                <li>
                  <strong>Cuando sumás un proyecto:</strong> tu email, el nombre
                  del proyecto, el link, la descripción, provincia y ciudad, el
                  tema, el estado y si lo hiciste vos. Publicamos todo menos tu
                  email.
                </li>
                <li>
                  <strong>Newsletter:</strong> tu email.
                </li>
                <li>
                  <strong>Problemas sin resolver:</strong> el texto y la ciudad
                  que escribís. No pedimos tu nombre.
                </li>
                <li>
                  <strong>Votos y “Me sirvió”:</strong> se cuentan sin saber
                  quién sos. Tu navegador guarda una marca para que no votes dos
                  veces.
                </li>
                <li>
                  <strong>Analítica, solo si aceptás:</strong> qué páginas
                  mirás, de dónde llegaste, tipo de dispositivo y navegador, y
                  la ciudad aproximada. Usamos Google Analytics 4, que no guarda
                  tu dirección IP.
                </li>
              </ul>

              <h3>Para qué los usamos</h3>
              <ul>
                <li>
                  Revisar y publicar los proyectos, y escribirte si hay dudas
                  sobre tu envío.
                </li>
                <li>Mandarte el newsletter, si te suscribiste.</li>
                <li>
                  Ver qué partes del sitio se usan y cuáles no, para mejorarlo.
                </li>
              </ul>
              <p>
                Tratamos tus datos con tu consentimiento, como pide la Ley
                25.326 de Protección de Datos Personales. Podés retirarlo cuando
                quieras.
              </p>

              <h3>Con quién los compartimos</h3>
              <p>
                Solo con los servicios que necesitamos para que el sitio
                funcione:
              </p>
              <ul>
                <li>
                  Alojamiento del sitio: Vercel Inc. Base de datos: Neon Inc.
                  Los dos guardan los datos en servidores de Estados Unidos.
                </li>
                <li>
                  Envío de mails (avisos, acceso al panel y newsletter): Brevo
                  (Sendinblue SAS, Francia).
                </li>
                <li>
                  Analítica: Google Analytics (Google LLC), solo si la aceptás.
                </li>
                <li>
                  Protección contra spam en los formularios: Cloudflare
                  Turnstile.
                </li>
              </ul>
              <p>
                Algunos de estos servicios guardan datos en servidores fuera de
                la Argentina. Al aceptar, consentís esa transferencia. Nunca le
                pasamos tus datos a nadie para que te venda algo.
              </p>

              <h3>Cuánto tiempo los guardamos</h3>
              <ul>
                <li>
                  El email de quien suma un proyecto: hasta 12 meses después de
                  publicarlo o rechazarlo.
                </li>
                <li>
                  El email del newsletter: hasta que te des de baja (hay un link
                  en cada envío).
                </li>
                <li>
                  Los datos de analítica: 14 meses, después se borran solos.
                </li>
              </ul>

              <h3>Tus derechos</h3>
              <p>
                Podés pedirnos ver qué datos tuyos tenemos, corregirlos,
                actualizarlos o borrarlos. Escribinos a hola@civictech.ar desde
                el email que usaste. Respondemos los pedidos de acceso dentro de
                los 10 días corridos y los de corrección o borrado dentro de los
                5 días hábiles.
              </p>
              <div
                style={{
                  margin: "20px 0 8px",
                  maxWidth: "68ch",
                  background: "#f5f6f8",
                  borderRadius: "18px",
                  padding: "20px 24px",
                  fontSize: "15px",
                  lineHeight: "1.65",
                  color: "#374151",
                }}
              >
                El titular de los datos personales tiene la facultad de ejercer
                el derecho de acceso a los mismos en forma gratuita a intervalos
                no inferiores a seis meses, salvo que se acredite un interés
                legítimo al efecto conforme lo establecido en el artículo 14,
                inciso 3 de la Ley N° 25.326. La AGENCIA DE ACCESO A LA
                INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la
                Ley N° 25.326, tiene la atribución de atender las denuncias y
                reclamos que interpongan quienes resulten afectados en sus
                derechos por incumplimiento de las normas vigentes en materia de
                protección de datos personales.
              </div>

              <h3>Seguridad, menores y cambios</h3>
              <p>
                Cuidamos los datos con medidas razonables: conexión cifrada,
                accesos limitados y copias de seguridad. Ningún sistema es
                infalible; si pasa algo que te afecte, te avisamos.
              </p>
              <p>
                El sitio no está pensado para menores de 13 años. Si cambiamos
                esta política, actualizamos la fecha de arriba y, si el cambio
                es importante, avisamos en el newsletter.
              </p>
            </section>

            <section
              id="cookies"
              aria-labelledby="h-ck"
              style={{
                marginTop: "112px",
                paddingTop: "112px",
                borderTop: "1px solid #eceef1",
              }}
            >
              <h2
                id="h-ck"
                style={{
                  margin: "0",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: "700",
                  fontSize: "40px",
                  letterSpacing: "-0.03em",
                  lineHeight: "1.05",
                }}
              >
                Cookies
              </h2>
              <p style={{ marginTop: "20px" }}>
                Las cookies son archivitos que el sitio guarda en tu navegador.
                Usamos dos tipos: las necesarias, para que el sitio funcione, y
                las de analítica, que solo se activan si decís que sí. Mientras
                no aceptes, Google Analytics no se carga.
              </p>

              <div className="overflow-x-auto">
                <table className="lg-tbl">
                  <thead>
                    <tr>
                      <th scope="col">Nombre</th>
                      <th scope="col">Para qué</th>
                      <th scope="col">Tipo</th>
                      <th scope="col">Duración</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <code>ct_consent</code>
                      </td>
                      <td>Recuerda qué elegiste en el aviso de cookies.</td>
                      <td>Necesaria</td>
                      <td>6 meses</td>
                    </tr>
                    <tr>
                      <td>
                        <code>ct_votos</code>
                      </td>
                      <td>
                        Recuerda tus votos y “Me sirvió” para que no se cuenten
                        dos veces.
                      </td>
                      <td>Necesaria</td>
                      <td>Hasta que borres los datos del navegador</td>
                    </tr>
                    <tr>
                      <td>
                        <code>ct_theme</code>
                      </td>
                      <td>
                        Recuerda si elegiste modo claro u oscuro. Solo se guarda
                        si usás el botón del encabezado.
                      </td>
                      <td>Necesaria</td>
                      <td>Hasta que borres los datos del navegador</td>
                    </tr>
                    <tr>
                      <td>
                        <code>_ga</code>
                      </td>
                      <td>
                        Google Analytics: distingue visitantes de forma anónima.
                      </td>
                      <td>Analítica</td>
                      <td>2 años</td>
                    </tr>
                    <tr>
                      <td>
                        <code>{GA_COOKIE}</code>
                      </td>
                      <td>
                        Google Analytics: mantiene la sesión de la visita.
                      </td>
                      <td>Analítica</td>
                      <td>2 años</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3>Tu elección</h3>
              <CookiePrefs />
              <p style={{ marginTop: "24px" }}>
                También podés borrar las cookies desde la configuración de tu
                navegador. Si lo hacés, te vamos a volver a preguntar.
              </p>
            </section>

            <section
              id="terminos"
              aria-labelledby="h-tos"
              style={{
                marginTop: "112px",
                paddingTop: "112px",
                borderTop: "1px solid #eceef1",
              }}
            >
              <h2
                id="h-tos"
                style={{
                  margin: "0",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: "700",
                  fontSize: "40px",
                  letterSpacing: "-0.03em",
                  lineHeight: "1.05",
                }}
              >
                Términos de uso
              </h2>
              <p style={{ marginTop: "20px" }}>
                Al usar civictech.ar aceptás estas reglas. Son pocas y
                razonables.
              </p>

              <h3>Qué es civictech.ar</h3>
              <p>
                Un directorio gratuito de proyectos de tecnología cívica de la
                Argentina. Mostramos qué existe, dónde y quién lo hace. No somos
                dueños de los proyectos que listamos ni hablamos en su nombre.
              </p>

              <h3>Usar el sitio y la API</h3>
              <p>
                Podés navegar, compartir y usar los datos del directorio.
                Pedimos que no lo satures con pedidos automáticos ni intentes
                romperlo. Si usás la API, citá la fuente con un link a
                civictech.ar.
              </p>

              <h3>Lo que sumás vos</h3>
              <ul>
                <li>
                  Lo que mandás tiene que ser cierto, y tenés que tener derecho
                  a compartirlo.
                </li>
                <li>
                  Nos das permiso, gratis y sin exclusividad, para publicarlo,
                  corregir la redacción para que se entienda y mostrarlo en el
                  sitio, el newsletter y la API.
                </li>
                <li>
                  Revisamos cada envío y podemos no publicarlo, editarlo o
                  sacarlo si no cumple con lo que entra en el mapa.
                </li>
                <li>
                  Si sos autor de un proyecto listado y querés cambiar algo o
                  que lo saquemos, escribinos y lo hacemos.
                </li>
              </ul>

              <h3>Contenido de otros</h3>
              <p>
                Cada proyecto, logo y marca es de sus autores. Parte de la
                información viene del Civic Tech Field Guide, que se publica
                bajo licencia CC BY-NC-SA y mantiene esa licencia. Los límites
                provinciales son de Natural Earth, de dominio público.
              </p>
              <p>
                Los datos propios del directorio se publican bajo licencia{" "}
                <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es">
                  Creative Commons Atribución-NoComercial-CompartirIgual 4.0 (CC
                  BY-NC-SA 4.0)
                </a>
                .
              </p>

              <h3>Sin garantías</h3>
              <p>
                Hacemos lo posible para que la información esté bien, pero puede
                haber datos viejos o errores. Por eso cada proyecto muestra su
                estado y si lo revisamos. Los links llevan a sitios de terceros
                que no controlamos. En la medida en que la ley lo permita, no
                respondemos por daños que surjan de usar la información del
                directorio.
              </p>

              <h3>Cambios y ley aplicable</h3>
              <p>
                Podemos actualizar estos términos; la fecha de arriba indica la
                última versión. Rigen las leyes de la República Argentina. Ante
                un conflicto, intervienen los tribunales ordinarios de la ciudad
                de Santa Fe, sin perjuicio de los derechos que la ley te
                reconozca.
              </p>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
