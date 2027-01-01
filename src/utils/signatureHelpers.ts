/* Regras puras: progresso do formulário, URLs seguras, link do WhatsApp e avatar por iniciais */
import { SignatureData } from "../types/signature";

/* Percentual dos campos obrigatórios preenchidos (a foto conta quando habilitada) */
export const calculateProgress = (state: SignatureData): number => {
  const fields: (keyof SignatureData)[] = state.withPhoto
    ? ["fullName", "phone", "position", "site", "photo"]
    : ["fullName", "phone", "position", "site"];
  const filled = fields.filter((f) => String(state[f] ?? "").trim().length > 0).length;
  return Math.round((filled / fields.length) * 100);
};

/* Domínio que abre na internet: tem ponto e termina com 2 caracteres ou mais, começando por letra ("Apple" sozinho não abre) */
const DOMINIO = /^([^.]+\.)+[a-z][a-z0-9-]+$/i;

/* Aceita só http(s) com domínio completo; completa "site.com" com https:// e recusa javascript:, data: etc. */
export function safeUrl(input: string): string {
  const s = String(input || "").trim();
  if (!s) return "";
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`;
  try {
    const u = new URL(withScheme);
    return (u.protocol === "https:" || u.protocol === "http:") && DOMINIO.test(u.hostname) ? u.href : "";
  } catch {
    return "";
  }
}

/* Aviso do campo de link preenchido com um endereço que não abre; vazio quando está certo ou em branco */
export function linkWarning(input: string, exemplo = "empresa.com.br"): string {
  return String(input || "").trim() && !safeUrl(input)
    ? `Use o formato ${exemplo}.`
    : "";
}

/* Imagem da foto: URL http(s) ou data:image base64 */
export function safeImage(input: string): string {
  const s = String(input || "").trim();
  if (/^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(s)) return s;
  return /^https?:\/\//i.test(s) ? safeUrl(s) : "";
}

/* wa.me só com dígitos (DDI + DDD + número) */
export function waLink(number: string): string {
  const d = String(number || "").replace(/\D/g, "");
  return d.length >= 10 ? `https://wa.me/${d}` : "";
}

/* Aviso do número que não abre a conversa certa: sem o DDI, o WhatsApp lê o DDD como código de país (#151).
   Nenhum DDI começa com 0; no Brasil, com o 55 e o DDD, são 12 ou 13 dígitos */
export function waWarning(number: string): string {
  const s = String(number || "").trim();
  const d = s.replace(/\D/g, "");
  if (!s) return "";
  if (!waLink(s)) return "Incompleto: o link não vai aparecer.";
  if (d.startsWith("0") || (!s.startsWith("+") && d.length <= 11)) return "Use + e o DDI: +55 11 90000-0000";
  return s.startsWith("+55") && d.length < 12 ? "Falta o DDD: +55 11 90000-0000" : "";
}

/* Iniciais das duas primeiras palavras que têm letra ou número, com o acento junto da letra.
   Emoji e pontuação ficam de fora: cortado ao meio, o emoji fazia o encodeURIComponent falhar e a página sumir */
export function nameInitials(name: string): string {
  const letras = String(name || "").split(/\s+/).map((p) => p.match(/[\p{L}\p{N}]\p{M}*/u)?.[0] ?? "").filter(Boolean);
  return letras.slice(0, 2).join("").toUpperCase() || "?";
}

/* Avatar SVG com as iniciais (substitui a foto de uma pessoa real usada como padrão) */
export function initialsAvatar(name: string): string {
  const initials = nameInitials(name);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="#1e3a8a"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-size="48" fill="#ffffff">${initials}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/* mailto: só para e-mail com formato válido (nome@dominio.tld) */
export function mailtoLink(email: string): string {
  const e = String(email || "").trim();
  return /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(e) ? `mailto:${e}` : "";
}

/* tel: com dígitos (e o + do DDI), para o telefone abrir a discagem no celular */
export function telLink(phone: string): string {
  const s = String(phone || "").trim();
  const d = s.replace(/\D/g, "");
  if (d.length < 8 || d.length > 15) return "";
  return `tel:${s.startsWith("+") ? "+" : ""}${d}`;
}

/* Aviso para a foto da assinatura de e-mail: o Gmail pede imagem por link público e
   vários clientes não mostram imagem embutida (base64) nem link http sem "s" */
export function photoWarning(photo: string): string {
  const s = String(photo || "").trim();
  if (/^data:image\//i.test(s)) return "Imagem embutida (base64) pode não aparecer no Gmail e no Outlook. Prefira um link https:// público da imagem.";
  if (/^http:\/\//i.test(s)) return "Link sem https:// pode ser bloqueado pelo cliente de e-mail. Use https://.";
  return "";
}

/* Limite da assinatura no Gmail: 10.000 caracteres, contando o HTML e as imagens embutidas
   (support.google.com/a/users/answer/9259758). O tamanho do outerHTML copiado é uma estimativa */
export const GMAIL_LIMIT = 10000;
export function gmailLimitWarning(htmlLength: number, fotoBase64 = false): string {
  if (htmlLength <= GMAIL_LIMIT) return "";
  const base = "A assinatura passa do limite de 10.000 caracteres do Gmail, que conta o HTML e as imagens embutidas.";
  return fotoBase64 ? `${base} Use um link https:// para a foto em vez de imagem base64.` : `${base} Encurte os textos e os links.`;
}

/* Dados obrigatórios preenchidos para mostrar a prévia */
export function hasRequiredData(s: SignatureData): boolean {
  const base = Boolean(s.fullName.trim() && s.phone.trim() && s.position.trim() && s.site.trim());
  return s.withPhoto ? base && Boolean(safeImage(s.photo)) : base;
}
/* Fim de signatureHelpers.ts */
