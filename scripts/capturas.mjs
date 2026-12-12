/* Capturas do README (#122): o site publicado a 1366 px e a 375 px, com dados de exemplo.
   Rodar: npx playwright install chromium && node scripts/capturas.mjs
   Outro endereço: SITE=http://127.0.0.1:4180/ node scripts/capturas.mjs (depois de npm run build e npx vite preview) */
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const SITE = process.env.SITE || "https://douglasabnovato.github.io/signature-generator/";
const SAIDA = new URL("../.github/", import.meta.url);
const HOST = new URL(SITE).host;

/* Dados de exemplo: nenhum dado pessoal real (domínio .example.com, reservado para exemplos) */
const EXEMPLO = {
  "Nome Completo": "Ada Lovelace",
  "Cargo e Setor": "Engenheira de Software",
  "Site Oficial": "empresa.example.com",
  "Telefone de Contato": "11 98888-7777",
  "E-mail profissional": "ada@empresa.example.com",
};

async function capturar(navegador, viewport, arquivo, opcoes = {}, rolarAtePrevia = false) {
  const contexto = await navegador.newContext({ viewport, ...opcoes });
  /* Só o próprio site: sem contagem de visita nem outra rede externa */
  await contexto.route((url) => url.host !== HOST, (r) => r.abort());
  const pagina = await contexto.newPage();
  await pagina.goto(SITE, { waitUntil: "networkidle" });
  for (const [rotulo, valor] of Object.entries(EXEMPLO)) {
    await pagina.getByLabel(new RegExp(rotulo)).fill(valor);
  }
  await pagina.getByRole("region", { name: "Pré-visualização" }).getByText("Ada Lovelace").first().waitFor();
  /* No celular, a prévia fica abaixo do formulário: a captura mostra a prévia e os botões */
  if (rolarAtePrevia) await pagina.getByRole("region", { name: "Pré-visualização" }).evaluate((el) => el.scrollIntoView({ block: "start" }));
  await pagina.waitForTimeout(500);
  await pagina.screenshot({ path: fileURLToPath(new URL(arquivo, SAIDA)), type: "jpeg", quality: 80 });
  await contexto.close();
  console.log(`ok: .github/${arquivo}`);
}

const navegador = await chromium.launch();
try {
  await capturar(navegador, { width: 1366, height: 768 }, "tela-atual-1366.jpg");
  await capturar(navegador, { width: 375, height: 812 }, "tela-atual-375.jpg", { isMobile: true, hasTouch: true }, true);
} finally {
  await navegador.close();
}
