/** WhatsApp integration stub — configure separately if needed. */

export function isWhatsAppConfigured() {
  return false;
}

export async function sendWhatsAppText() {
  return { sent: false, reason: 'not_configured' };
}

export async function sendLeadWhatsAppMessage() {
  return { sent: false, reason: 'not_configured' };
}
