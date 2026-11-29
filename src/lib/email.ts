import "server-only";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const FROM = process.env.EMAIL_FROM || "civictech.ar <hola@civictech.ar>";

export const EMAIL_ENABLED = !!process.env.BREVO_API_KEY;

/** "civictech.ar <hola@civictech.ar>" → { name, email }, que es como lo pide Brevo. */
function parseFrom(from: string) {
  const m = from.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  return m
    ? { name: m[1].replace(/^"|"$/g, "") || undefined, email: m[2] }
    : { email: from.trim() };
}

/**
 * Manda un mail con la API transaccional de Brevo. Sin BREVO_API_KEY (en local) lo muestra en la terminal,
 * así podés copiar el link de login o ver el texto del aviso.
 */
export async function sendEmail(
  to: string,
  subject: string,
  text: string,
): Promise<boolean> {
  if (!EMAIL_ENABLED) {
    console.log(
      `\n──── mail (no se envía: falta BREVO_API_KEY) ────\nPara: ${to}\nAsunto: ${subject}\n\n${text}\n──────────────────────────────────────────────\n`,
    );
    return false;
  }
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY!,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: parseFrom(FROM),
        to: [{ email: to }],
        subject,
        textContent: text,
      }),
    });
    if (!res.ok) console.error("Brevo:", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("Brevo:", e);
    return false;
  }
}

const firma = `\n\n—\ncivictech.ar · El mapa de la tecnología cívica argentina\n${SITE}`;

export const mails = {
  login: (link: string) => ({
    subject: "Tu link para entrar al panel de civictech.ar",
    text: `Hola. Entrá al panel con este link (vale 15 minutos y sirve una sola vez):\n\n${link}\n\nSi no lo pediste vos, ignorá este mail.${firma}`,
  }),
  published: (name: string | null, project: string, place: string) => ({
    subject: `Ya está ${project} en civictech.ar`,
    text: `¡Hola${name ? " " + name : ""}!\n\nYa publicamos ${project} en el mapa de ${place}. Gracias por sumarlo.\n\nMiralo acá: ${SITE}\n\nSi hay algún dato para corregir, respondé este mail.${firma}`,
  }),
  rejected: (name: string | null, project: string, reason: string) => ({
    subject: `Sobre ${project} en civictech.ar`,
    text: `¡Hola${name ? " " + name : ""}!\n\nGracias por sumar ${project}. Por ahora no lo publicamos: ${reason}.\n\nSi te parece que es un error o querés agregar información, respondé este mail y lo vemos.${firma}`,
  }),
  welcome: (token: string) => ({
    subject: "Ya estás suscripto a civictech.ar",
    text: `¡Gracias por suscribirte! Una vez por mes te mandamos un proyecto de tecnología cívica de algún lugar del país.\n\nPara darte de baja: ${SITE}/newsletter/baja?token=${token}${firma}`,
  }),
};
