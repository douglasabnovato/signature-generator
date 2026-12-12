/* Celular (375 × 812 px): a página não rola na horizontal e os botões da prévia ficam ao alcance (#115) */
import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

test.beforeEach(async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
});

/* Sem overflow escondido: mede a largura real do documento (a prévia pode rolar dentro da própria caixa) */
async function semRolagemLateral(page: Page, quando: string) {
  const { scroll, cliente } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(scroll, `${quando}: largura do documento`).toBe(cliente);
}

test("no celular, preenche os campos, vê a prévia e baixa sem rolagem horizontal", async ({ page }) => {
  await page.goto("/");
  await semRolagemLateral(page, "tela vazia");

  await page.getByLabel(/Nome Completo/).fill("Ada Lovelace");
  await page.getByLabel(/Cargo e Setor/).fill("Engenheira de Software");
  await page.getByLabel(/Site Oficial/).fill("empresa.example.com");
  await page.getByLabel(/Telefone de Contato/).fill("11 90000-0000");
  await page.getByLabel(/E-mail profissional/).fill("ada@empresa.example.com");
  await expect(page.getByRole("region", { name: "Pré-visualização" })).toContainText("Ada Lovelace");
  await semRolagemLateral(page, "com a prévia");

  for (const nome of ["Copiar assinatura", "Baixar como imagem (PNG)"]) {
    const botao = page.getByRole("button", { name: nome });
    await botao.scrollIntoViewIfNeeded();
    await expect(botao).toBeInViewport({ ratio: 1 });
    await expect(botao).toBeEnabled();
  }
  const [arquivo] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Baixar como imagem (PNG)" }).tap(),
  ]);
  expect(arquivo.suggestedFilename()).toMatch(/ada-lovelace\.png$/);
  await expect(page.getByText("Imagem PNG baixada.")).toBeVisible();
  await semRolagemLateral(page, "com o aviso de download");
});
test("no celular, um e-mail longo aparece inteiro dentro do cartão, com respiro e sem rolagem na prévia (#128)", async ({ page }) => {
  const email = "ada.lovelace.engenharia@departamento-de-software.example.com";
  await page.goto("/");
  await page.getByLabel(/Nome Completo/).fill("Ada Lovelace");
  await page.getByLabel(/Cargo e Setor/).fill("Engenheira de Software");
  await page.getByLabel(/Site Oficial/).fill("empresa.example.com");
  await page.getByLabel(/Telefone de Contato/).fill("11 90000-0000");
  await page.getByLabel(/E-mail profissional/).fill(email);

  const previa = page.getByRole("region", { name: "Pré-visualização" });
  const link = previa.getByRole("link", { name: email });
  await expect(link).toBeVisible();
  const medidas = await previa.evaluate((regiao, texto) => {
    const caixa = regiao.querySelector<HTMLElement>(".preview")!;
    const cartao = caixa.querySelector<HTMLElement>(".signature")!.getBoundingClientRect();
    const a = [...caixa.querySelectorAll("a")].find((el) => el.textContent === texto)!;
    const partes = [...a.getClientRects()];
    return {
      rolagem: caixa.scrollWidth - caixa.clientWidth,
      direita: cartao.right - Math.max(...partes.map((r) => r.right)),
      esquerdaCartao: cartao.left,
      esquerdaLink: Math.min(...partes.map((r) => r.left)),
      caixaDireita: caixa.getBoundingClientRect().right,
      cartaoDireita: cartao.right,
    };
  }, email);
  expect(medidas.rolagem, "a prévia não rola na horizontal").toBeLessThanOrEqual(0);
  expect(medidas.direita, "respiro à direita do e-mail dentro do cartão").toBeGreaterThanOrEqual(8);
  expect(medidas.esquerdaLink).toBeGreaterThanOrEqual(medidas.esquerdaCartao);
  expect(medidas.cartaoDireita, "o cartão cabe na caixa da prévia").toBeLessThanOrEqual(medidas.caixaDireita);
  await semRolagemLateral(page, "com o e-mail longo");
});

test("no celular, um cargo longo quebra a linha e a prévia não rola nos 3 modelos de e-mail (#132)", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Nome Completo/).fill("Ada Lovelace");
  await page.getByLabel(/Cargo e Setor/).fill("Gerente de Engenharia de Plataforma");
  await page.getByLabel(/Site Oficial/).fill("empresa.example.com");
  await page.getByLabel(/Telefone de Contato/).fill("11 90000-0000");
  await page.getByLabel(/E-mail profissional/).fill("ada@empresa.example.com");

  const previa = page.getByRole("region", { name: "Pré-visualização" });
  for (const modelo of ["Clássico (Divisor Vertical)", "Moderno (Card Destaque)", "Minimalista (Barra Lateral)"]) {
    await page.getByRole("combobox", { name: /Estilo do Design/ }).click();
    await page.getByRole("option", { name: modelo, exact: true }).click();
    await expect(page.getByRole("combobox", { name: /Estilo do Design/ })).toHaveText(modelo);
    await expect(previa).toContainText("Gerente de Engenharia de Plataforma");
    const rolagem = await page.locator(".preview").evaluate((caixa) => caixa.scrollWidth - caixa.clientWidth);
    expect(rolagem, `${modelo}: a prévia não rola na horizontal`).toBeLessThanOrEqual(0);
  }
  await semRolagemLateral(page, "com o cargo longo");
});
/* Fim de e2e/celular.pw.ts */
