// Email notifications. Works with any SMTP account (Gmail app password, Zoho, cPanel mail...).
// If SMTP_HOST is not set, nothing is sent and the enquiry is still saved.
// Email failures are logged and NEVER fail the visitor's request.

const LABELS = {
  quote: "Quote request",
  emergency: "EMERGENCY call-out",
  contact: "Contact message",
  survey: "Site survey request",
  chat: "Chat enquiry",
};

const oneLine = (s) => String(s ?? "").replace(/[\r\n]+/g, " ").trim();

export function buildMessages(e, { siteName = "Orac Systems", acknowledge = true } = {}) {
  const urgent = e.type === "emergency";
  const lines = [
    ["Type", LABELS[e.type] || e.type],
    ["Reference", e.id.slice(0, 8).toUpperCase()],
    ["Received", e.createdAt],
    ["Name", e.name],
    ["Company", e.company],
    ["Phone", e.phone],
    ["Email", e.email],
    ["Site location", e.siteLocation],
    ["Survey type", e.surveyType],
    ["Booked slot", e.slotDate ? `${e.slotDate} ${e.slotTime} (${e.slotStatus})` : ""],
    ["Preferred date", e.slotDate ? "" : [e.preferredDate, e.preferredTime].filter(Boolean).join(" ")],
    ["Items", (e.items || []).join("; ")],
    ["Message", e.message],
    ["Came from page", e.page],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`);

  const staff = {
    subject: oneLine(`${urgent ? "URGENT: " : ""}${LABELS[e.type] || e.type} from ${e.name}`),
    text: `${lines.join("\n")}\n\nFollow up promptly. Update the status in the admin dashboard.`,
    replyTo: e.email || undefined,
  };

  const customer =
    acknowledge && e.email
      ? {
          subject: `We received your request (ref ${e.id.slice(0, 8).toUpperCase()})`,
          text:
            `Hello ${oneLine(e.name)},\n\nThank you for contacting ${siteName}. We have received your request ` +
            `(reference ${e.id.slice(0, 8).toUpperCase()}) and a member of the team will be in touch.\n` +
            (urgent ? "\nFor an active breakdown, please also call us so we can respond faster.\n" : "") +
            (e.slotDate ? `\nRequested survey time: ${e.slotDate} at ${e.slotTime} (Zimbabwe time). We will confirm it with you; until then the time is held for you.\n` : "") +
            `\n${siteName}`,
        }
      : null;

  return { staff, customer };
}

// Sent to the customer when staff confirm or cancel a booked survey slot.
export function buildSlotMessage(e, { siteName = "Orac Systems" } = {}) {
  if (!e.email || !e.slotDate || !["confirmed", "cancelled"].includes(e.slotStatus)) return null;
  const ref = e.id.slice(0, 8).toUpperCase();
  const when = `${e.slotDate} at ${e.slotTime} (Zimbabwe time)`;
  return e.slotStatus === "confirmed"
    ? { subject: `Your site survey is confirmed (ref ${ref})`, text: `Hello ${oneLine(e.name)},\n\nYour site survey is confirmed for ${when}.\n\nIf you need to change it, please reply to this email or call us.\n\n${siteName}` }
    : { subject: `Your site survey time was cancelled (ref ${ref})`, text: `Hello ${oneLine(e.name)},\n\nWe are sorry: the survey time ${when} has been cancelled. We will contact you to arrange another time, or you can request a new one on our website.\n\n${siteName}` };
}

export async function createMailer(env = process.env, log = console) {
  if (!env.SMTP_HOST) {
    return { enabled: false, notify: async () => ({ sent: false }), notifySlot: async () => ({ sent: false }) };
  }

  let transport;
  try {
    const { default: nodemailer } = await import("nodemailer");
    const port = Number(env.SMTP_PORT) || 587;
    transport = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  } catch (err) {
    log.error("Email disabled: could not load nodemailer (run npm install).", err.message);
    return { enabled: false, notify: async () => ({ sent: false }), notifySlot: async () => ({ sent: false }) };
  }

  const from = env.MAIL_FROM || env.SMTP_USER;
  const to = (env.NOTIFY_EMAIL || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!from || to.length === 0) {
    log.error("Email disabled: set MAIL_FROM (or SMTP_USER) and NOTIFY_EMAIL.");
    return { enabled: false, notify: async () => ({ sent: false }), notifySlot: async () => ({ sent: false }) };
  }

  return {
    enabled: true,
    async notify(enquiry) {
      const { staff, customer } = buildMessages(enquiry, { acknowledge: env.ACK_CUSTOMER !== "false" });
      let sent = false;
      try {
        await transport.sendMail({ from, to, ...staff });
        sent = true;
      } catch (err) {
        log.error(`Staff email failed for ${enquiry.id}:`, err.message);
      }
      if (customer) {
        try {
          await transport.sendMail({ from, to: enquiry.email, ...customer });
        } catch (err) {
          log.error(`Customer acknowledgement failed for ${enquiry.id}:`, err.message);
        }
      }
      return { sent };
    },
    async notifySlot(enquiry) {
      const msg = buildSlotMessage(enquiry);
      if (!msg) return { sent: false };
      try {
        await transport.sendMail({ from, to: enquiry.email, ...msg });
        return { sent: true };
      } catch (err) {
        log.error(`Slot email failed for ${enquiry.id}:`, err.message);
        return { sent: false };
      }
    },
  };
}
