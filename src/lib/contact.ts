// Contato público do site. O número vem do ambiente (NEXT_PUBLIC_WHATSAPP_NUMBER, lido no build).
export const OWNER_NAME = "Arthur Moller de Brito";

export function whatsappNumber() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || "";
  return /^\d{10,15}$/.test(number) ? number : "";
}

/** Link do WhatsApp com mensagem pronta; vazio se o número não estiver configurado. */
export function whatsappLink(message = "Olá! Vim pelo site Oráculo Cósmico e queria saber sobre uma leitura de cartas com você.") {
  const number = whatsappNumber();
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : "";
}
