/* Guarda o formulário neste navegador, para não perder os dados ao recarregar (#105). Nada é enviado.
   Sem "Lembrar neste navegador", fica no sessionStorage, só desta aba (reabrir a aba pode trazer de volta); com a caixa marcada, fica no localStorage (#156) */
import { SignatureData } from "../types/signature";

export const CHAVE = "signature-generator:formulario";

/* O "Copiado" é da visita, e as especialidades não têm campo na tela: os dois ficam de fora */
const paraGuardar = ({ copied: _copied, specialties: _specialties, ...campos }: SignatureData) => campos;

/* A caixa começa marcada só quando há dados no localStorage, inclusive os de antes dela (#156). O que é desta aba vale primeiro */
export function lembrando(): boolean {
  try {
    return sessionStorage.getItem(CHAVE) === null && localStorage.getItem(CHAVE) !== null;
  } catch {
    return false;
  }
}

/* Lê o que foi guardado; campo que falta, sobra ou veio com outro tipo fica com o valor inicial */
export function lerFormulario(inicial: SignatureData, modelos: Record<string, [string, string][]>): SignatureData {
  try {
    const salvo = JSON.parse(sessionStorage.getItem(CHAVE) ?? localStorage.getItem(CHAVE) ?? "{}") ?? {};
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
export function guardarFormulario(atual: SignatureData, inicial: SignatureData, lembrar: boolean): boolean {
  try {
    const lugar = lembrar ? localStorage : sessionStorage;
    const texto = JSON.stringify(paraGuardar(atual));
    if (texto === JSON.stringify(paraGuardar(inicial))) lugar.removeItem(CHAVE);
    else lugar.setItem(CHAVE, texto);
    if (lembrar) sessionStorage.removeItem(CHAVE);
    return true;
  } catch {
    /* Sem espaço para a versão nova (foto grande, por exemplo): a antiga não fica para voltar no lugar dela */
    apagarGuardado(lembrar ? ["localStorage", "sessionStorage"] : ["sessionStorage"]);
    return false;
  }
}

/* O evento veio do localStorage? Com ele bloqueado, a consulta lança erro, e a resposta é não */
export function doLocalStorage(e: StorageEvent): boolean {
  try { return e.storageArea === localStorage; } catch { return false; }
}

/* Apaga na hora o que foi guardado. Um lugar bloqueado não impede de apagar o outro */
export function apagarGuardado(lugares: ("localStorage" | "sessionStorage")[] = ["localStorage", "sessionStorage"]) {
  for (const lugar of lugares) {
    try { window[lugar].removeItem(CHAVE); } catch { /* armazenamento bloqueado: não há o que apagar */ }
  }
}
/* Fim de formularioSalvo.ts */
