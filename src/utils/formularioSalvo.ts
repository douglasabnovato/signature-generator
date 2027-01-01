/* Guarda o formulário no localStorage deste navegador, para não perder os dados ao recarregar (#105). Nada é enviado */
import { SignatureData } from "../types/signature";

export const CHAVE = "signature-generator:formulario";

/* O "Copiado" é da visita, e as especialidades não têm campo na tela: os dois ficam de fora */
const paraGuardar = ({ copied: _copied, specialties: _specialties, ...campos }: SignatureData) => campos;

/* Lê o que foi guardado; campo que falta, sobra ou veio com outro tipo fica com o valor inicial */
export function lerFormulario(inicial: SignatureData, modelos: Record<string, [string, string][]>): SignatureData {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? "{}") ?? {};
    const campos = Object.entries(paraGuardar(inicial)).map(([k, v]) => [k, Object.hasOwn(salvo, k) && typeof salvo[k] === typeof v ? salvo[k] : v]);
    const lido = { ...inicial, ...Object.fromEntries(campos) } as SignatureData;
    if (!Object.hasOwn(modelos, lido.productType)) lido.productType = inicial.productType;
    const doProduto = modelos[lido.productType].map(([valor]) => valor);
    if (!doProduto.includes(lido.template)) lido.template = doProduto[0] as SignatureData["template"];
    return lido;
  } catch {
    return inicial;
  }
}

/* Guarda o formulário ou, se ele voltou ao início, apaga o que havia. Responde false se o navegador não deixar */
export function guardarFormulario(atual: SignatureData, inicial: SignatureData): boolean {
  try {
    const texto = JSON.stringify(paraGuardar(atual));
    if (texto === JSON.stringify(paraGuardar(inicial))) localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, texto);
    return true;
  } catch {
    /* Sem espaço para a versão nova (foto grande, por exemplo): a antiga não fica para voltar no lugar dela */
    try { localStorage.removeItem(CHAVE); } catch { /* armazenamento bloqueado: não há o que apagar */ }
    return false;
  }
}
/* Fim de formularioSalvo.ts */
