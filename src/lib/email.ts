import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM_EMAIL ?? "noreply@pixelmaker.com";

export async function sendWelcomeEmail(to: string, name: string, accountName: string) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: `Bienvenido a Pixel Maker CRM, ${name}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>¡Bienvenido, ${name}!</h2>
        <p>Tu cuenta para <strong>${accountName}</strong> ha sido creada correctamente.</p>
        <p>Ya puedes comenzar a gestionar tus contactos y automatizar tus ventas.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="
          display: inline-block;
          background: #000;
          color: #fff;
          padding: 12px 24px;
          border-radius: 6px;
          text-decoration: none;
          margin-top: 16px;
        ">Ir al Dashboard</a>
        <p style="margin-top: 32px; color: #888; font-size: 12px;">
          Pixel Maker CRM &mdash; Tu plataforma All-in-One
        </p>
      </div>
    `,
  });
}

export async function sendNewLeadNotification(
  to: string,
  agentName: string,
  leadName: string,
  leadEmail: string
) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: `Nuevo lead: ${leadName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Nuevo lead asignado</h2>
        <p>Hola ${agentName}, se te ha asignado un nuevo contacto:</p>
        <ul>
          <li><strong>Nombre:</strong> ${leadName}</li>
          <li><strong>Email:</strong> ${leadEmail}</li>
        </ul>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/contacts" style="
          display: inline-block;
          background: #000;
          color: #fff;
          padding: 12px 24px;
          border-radius: 6px;
          text-decoration: none;
          margin-top: 16px;
        ">Ver contacto</a>
      </div>
    `,
  });
}
