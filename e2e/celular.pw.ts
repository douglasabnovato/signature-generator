/* Celular (375 × 812 px): a página não rola na horizontal e os botões da prévia ficam ao alcance (#115) */
import { readFileSync } from "node:fs";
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
test("no celular, o atalho leva à prévia de exemplo, que não recebe foco nem é copiada", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const previa = page.getByRole("region", { name: "Pré-visualização" });
  await expect(previa).not.toBeInViewport();
  const atalho = page.getByRole("link", { name: "Ver a prévia" });
  await expect(atalho).toBeInViewport({ ratio: 1 });
  await atalho.tap();
  await expect(page.locator(".preview-example")).toBeInViewport({ ratio: 1 });
  await expect(previa).toContainText("Exemplo com dados inventados");
  await expect(page.getByRole("button", { name: /Copiar|Baixar/ })).toHaveCount(0);
  await page.evaluate(() => navigator.clipboard.writeText("antes"));
  await page.keyboard.press("Control+a");
  await page.keyboard.press("Control+c");
  expect(await page.evaluate(() => navigator.clipboard.readText())).not.toContain("Nome da Pessoa");
  await semRolagemLateral(page, "com o exemplo");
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

test("no celular, o classic com foto não rola na prévia; o HTML copiado e o PNG mantêm a foto de 110 px (#134)", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Nome Completo/).fill("Ada Lovelace");
  await page.getByLabel(/Cargo e Setor/).fill("Gerente de Engenharia de Plataforma");
  await page.getByLabel(/Site Oficial/).fill("empresa.example.com");
  await page.getByLabel(/Telefone de Contato/).fill("11 90000-0000");
  await page.getByLabel(/E-mail profissional/).fill("ada@empresa.example.com");
  const foto = page.getByLabel(/Link da Foto de Perfil/);
  if (!(await foto.isVisible())) await page.locator('input[name="withPhoto"]').click();
  await foto.fill("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==");

  const imagem = page.locator(".preview .main-image");
  await expect(imagem).toBeVisible();
  await expect(imagem).toHaveCSS("width", "72px");
  const rolagem = await page.locator(".preview").evaluate((caixa) => caixa.scrollWidth - caixa.clientWidth);
  expect(rolagem, "a prévia com foto não rola na horizontal").toBeLessThanOrEqual(0);
  await semRolagemLateral(page, "classic com foto");

  /* O "Copiar" leva o outerHTML: o tamanho cheio vai nos atributos do img */
  const html = await page.locator(".signature").evaluate((no) => no.outerHTML);
  expect(html).toMatch(/<img[^>]*width="110px"[^>]*height="110px"/);
  expect(html).not.toContain("signature-export");

  /* Largura da assinatura com a foto de 110 px: é a que o PNG (escala 2) tem de ter */
  const larguras = await page.locator(".signature").evaluate((no) => {
    const previa = no.getBoundingClientRect().width;
    no.classList.add("signature-export");
    const cheia = no.getBoundingClientRect().width;
    no.classList.remove("signature-export");
    return { previa, cheia };
  });
  expect(larguras.cheia).toBeGreaterThan(larguras.previa);
  const [arquivo] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Baixar como imagem (PNG)" }).tap(),
  ]);
  const png = readFileSync(await arquivo.path());
  expect(Math.abs(png.readUInt32BE(16) - larguras.cheia * 2), "largura do PNG").toBeLessThanOrEqual(2);
  await expect(page.locator(".signature")).not.toHaveClass(/signature-export/);
  await expect(imagem).toHaveCSS("width", "72px");
});

test("a 320 e 360 px, o classic com foto não rola na prévia; a foto fica acima do texto e o PNG mantém os 110 px (#137)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await page.getByLabel(/Nome Completo/).fill("Ada Lovelace");
  await page.getByLabel(/Cargo e Setor/).fill("Gerente de Engenharia de Plataforma");
  await page.getByLabel(/Site Oficial/).fill("empresa.example.com");
  await page.getByLabel(/Telefone de Contato/).fill("11 90000-0000");
  await page.getByLabel(/E-mail profissional/).fill("ada@empresa.example.com");
  await page.locator('input[name="withPhoto"]').click();
  await page.getByLabel(/Link da Foto de Perfil/).fill("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==");
  await expect(page.locator(".preview .main-image")).toBeVisible();

  for (const largura of [320, 360, 375]) {
    await page.setViewportSize({ width: largura, height: 740 });
    const { rolagem, fotoAcima } = await page.locator(".preview").evaluate((caixa) => {
      const foto = caixa.querySelector(".main-image")!.getBoundingClientRect();
      const nome = [...caixa.querySelectorAll("td")].find((td) => td.textContent === "Ada Lovelace")!.getBoundingClientRect();
      return { rolagem: caixa.scrollWidth - caixa.clientWidth, fotoAcima: foto.bottom <= nome.top };
    });
    expect(rolagem, `a ${largura} px, a prévia não rola na horizontal`).toBeLessThanOrEqual(0);
    expect(fotoAcima, `a ${largura} px, foto acima do texto`).toBe(largura < 375);
    await semRolagemLateral(page, `a ${largura} px`);
  }

  /* O arranjo do celular é só da prévia: o PNG sai com a foto ao lado do texto, no tamanho cheio */
  await page.setViewportSize({ width: 320, height: 740 });
  const cheia = await page.locator(".signature").evaluate((no) => {
    no.classList.add("signature-export");
    const foto = no.querySelector(".main-image")!.getBoundingClientRect();
    const nome = [...no.querySelectorAll("td")].find((td) => td.textContent === "Ada Lovelace")!.getBoundingClientRect();
    const medida = { largura: no.getBoundingClientRect().width, foto: foto.width, aoLado: foto.right <= nome.left };
    no.classList.remove("signature-export");
    return medida;
  });
  expect(cheia.foto).toBe(110);
  expect(cheia.aoLado, "no PNG, a foto fica ao lado do texto").toBe(true);
  const [arquivo] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Baixar como imagem (PNG)" }).tap(),
  ]);
  const png = readFileSync(await arquivo.path());
  expect(Math.abs(png.readUInt32BE(16) - cheia.largura * 2), "largura do PNG").toBeLessThanOrEqual(2);
});

const FOTO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const NOTA = "No e-mail e no PNG, a foto fica ao lado do nome.";

async function preencher(page: Page, site: string) {
  await page.goto("/");
  await page.getByLabel(/Nome Completo/).fill("Ada Lovelace");
  await page.getByLabel(/Cargo e Setor/).fill("Gerente de Engenharia de Plataforma");
  await page.getByLabel(/Site Oficial/).fill(site);
  await page.getByLabel(/Telefone de Contato/).fill("11 90000-0000");
  await page.getByLabel(/E-mail profissional/).fill("ada@empresa.example.com");
}

async function comFoto(page: Page) {
  await page.locator('input[name="withPhoto"]').click();
  await page.getByLabel(/Link da Foto de Perfil/).fill(FOTO);
}

async function escolherModelo(page: Page, modelo: string) {
  await page.getByRole("combobox", { name: /Estilo do Design/ }).click();
  await page.getByRole("option", { name: modelo, exact: true }).click();
  await expect(page.getByRole("combobox", { name: /Estilo do Design/ })).toHaveText(modelo);
}

test("a 320 px, o classic sem foto e o modern mantêm o arranjo em tabela (#139)", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await preencher(page, "empresa.example.com");
  /* O display das partes da tabela: sem o :has(.main-image) no App.css, todas virariam "block" */
  const arranjo = () => page.locator(".signature").evaluate((no) =>
    [...new Set([...no.querySelectorAll("tbody, tr, td")].map((el) => getComputedStyle(el).display))].sort());
  const tabela = ["table-cell", "table-row", "table-row-group"];
  await expect(page.locator(".preview .main-image")).toHaveCount(0);
  expect(await arranjo(), "classic sem foto").toEqual(tabela);

  await escolherModelo(page, "Moderno (Card Destaque)");
  expect(await arranjo(), "modern sem foto").toEqual(tabela);
  await comFoto(page);
  await expect(page.locator(".signature img")).toBeVisible();
  expect(await arranjo(), "modern com foto").toEqual(tabela);
});

test("a legenda da foto aparece só abaixo de 375 px, no classic com foto, e fica fora do HTML copiado (#139)", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await preencher(page, "empresa.example.com");
  const nota = page.getByText(NOTA);
  await expect(nota, "classic sem foto").toHaveCount(0);
  await comFoto(page);
  await expect(nota).toBeVisible();
  /* O "Copiar" e o PNG saem do nó .signature: a legenda não está dentro dele */
  await expect(page.locator(".signature")).toHaveCount(1);
  await expect(page.locator(".signature")).not.toContainText(NOTA);
  await semRolagemLateral(page, "com a legenda");
  await page.setViewportSize({ width: 375, height: 740 });
  await expect(nota, "a 375 px, a foto já fica ao lado").toBeHidden();
  await page.setViewportSize({ width: 320, height: 740 });
  await escolherModelo(page, "Moderno (Card Destaque)");
  await expect(nota, "modern com foto").toHaveCount(0);
});

test("um site longo quebra a linha e o classic não rola na prévia, com e sem foto; o HTML copiado não muda (#140)", async ({ page }) => {
  const site = "departamento-de-engenharia.empresa.example.com";
  await preencher(page, site);
  const link = page.locator(".signature").getByRole("link", { name: site });
  for (const foto of [false, true]) {
    if (foto) await comFoto(page);
    await expect(page.locator(".preview .main-image")).toHaveCount(foto ? 1 : 0);
    for (const largura of [320, 340, 375, 412]) {
      await page.setViewportSize({ width: largura, height: 740 });
      const rolagem = await page.locator(".preview").evaluate((caixa) => caixa.scrollWidth - caixa.clientWidth);
      expect(rolagem, `a ${largura} px, ${foto ? "com" : "sem"} foto`).toBeLessThanOrEqual(0);
      await semRolagemLateral(page, `a ${largura} px, ${foto ? "com" : "sem"} foto`);
    }
  }
  /* A quebra vem só do App.css: o link copiado segue sem ela, e o PNG (signature-export) também */
  expect(await link.getAttribute("style")).not.toMatch(/overflow-wrap|white-space/);
  const noPng = await page.locator(".signature").evaluate((no) => {
    no.classList.add("signature-export");
    const quebra = getComputedStyle(no.querySelector(".signature-site")!).overflowWrap;
    no.classList.remove("signature-export");
    return quebra;
  });
  expect(noPng).toBe("normal");
});

test("um site longo, com ou sem hífen, não faz o modern nem o minimalist rolar na prévia, com e sem foto (#143)", async ({ page }) => {
  await preencher(page, "empresa.example.com");
  for (const foto of [false, true]) {
    if (foto) await comFoto(page);
    for (const modelo of ["Moderno (Card Destaque)", "Minimalista (Barra Lateral)"]) {
      await escolherModelo(page, modelo);
      for (const site of ["departamento-de-engenharia.empresa.example.com", "departamentodeengenhariadeplataforma.example.com"]) {
        await page.getByLabel(/Site Oficial/).fill(site);
        await expect(page.locator(".preview .signature-site")).toHaveText(site);
        for (const largura of [320, 340, 375, 412]) {
          await page.setViewportSize({ width: largura, height: 740 });
          const quando = `${modelo}, ${foto ? "com" : "sem"} foto, ${site}, a ${largura} px`;
          const rolagem = await page.locator(".preview").evaluate((caixa) => caixa.scrollWidth - caixa.clientWidth);
          expect(rolagem, quando).toBeLessThanOrEqual(0);
          await semRolagemLateral(page, quando);
        }
      }
      /* Só na prévia: o PNG (signature-export) sai sem a quebra */
      const noPng = await page.locator(".signature").evaluate((no) => {
        no.classList.add("signature-export");
        const quebra = getComputedStyle(no.querySelector(".signature-site")!).overflowWrap;
        no.classList.remove("signature-export");
        return quebra;
      });
      expect(noPng, modelo).toBe("normal");
    }
  }
});

test("um site longo sem hífen fica dentro do cartão Sleek Dark, sem rolar a prévia", async ({ page }) => {
  const site = "departamentodeengenhariadeplataforma.example.com";
  await preencher(page, site);
  await page.getByRole("combobox", { name: /Produto de Identidade Digital/ }).click();
  await page.getByRole("option", { name: "Cartão de Visitas Digital", exact: true }).click();
  await escolherModelo(page, "Sleek Dark (Minimalista Escuro)");
  await expect(page.locator(".signature")).toContainText(site);
  for (const largura of [320, 360, 412, 1280]) {
    await page.setViewportSize({ width: largura, height: 740 });
    const { rolagem, sobra } = await page.locator(".preview").evaluate((caixa, texto) => {
      const cartao = caixa.querySelector(".signature")!;
      const linha = [...cartao.querySelectorAll("div")].filter((el) => el.textContent?.includes(texto)).pop()!;
      const trecho = document.createRange();
      trecho.selectNodeContents(linha);
      return {
        rolagem: caixa.scrollWidth - caixa.clientWidth,
        sobra: cartao.getBoundingClientRect().right - trecho.getBoundingClientRect().right,
      };
    }, site);
    expect(rolagem, `a ${largura} px, a prévia não rola na horizontal`).toBeLessThanOrEqual(0);
    expect(sobra, `a ${largura} px, o site termina dentro do cartão`).toBeGreaterThanOrEqual(16);
    await semRolagemLateral(page, `a ${largura} px`);
  }
});

for (const width of [320, 375, 1366]) {
  test(`a ${width} px, o aviso de link só aparece ao sair do campo e não empurra o formulário`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    const altura = () => page.locator("form").evaluate((el) => el.getBoundingClientRect().height);
    const antes = await altura();
    for (const rotulo of [/Site Oficial/, /Link do LinkedIn/, /Link do GitHub/, /Link do Instagram/, /Número do WhatsApp/, /Link do Canal no YouTube/]) {
      const campo = page.getByLabel(rotulo);
      await campo.pressSequentially("Ada");
      await expect(campo, "ainda digitando").toHaveAttribute("aria-invalid", "false");
      await campo.blur();
      await expect(campo).toHaveAttribute("aria-invalid", "true");
      expect(await altura(), `altura do formulário com o aviso de ${rotulo}`).toBe(antes);
    }
    await semRolagemLateral(page, "com os seis avisos");
    /* O aviso mais comprido do WhatsApp também cabe numa linha */
    const whatsapp = page.getByLabel(/Número do WhatsApp/);
    await whatsapp.fill("(11) 90000-0000");
    await whatsapp.blur();
    await expect(whatsapp).toHaveAccessibleDescription("Use + e o DDI: +55 11 90000-0000");
    expect(await altura(), "altura do formulário com o aviso do DDI").toBe(antes);
  });
}

test("a 320 px, o crachá Corporate Clean mostra setor comprido, código e validade dentro do cartão (#154)", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto("/");
  await page.getByRole("combobox", { name: /Produto de Identidade Digital/ }).click();
  await page.getByRole("option", { name: "Crachá Digital (ID Card)" }).click();
  await page.getByRole("combobox", { name: /Estilo do Design/ }).click();
  await page.getByRole("option", { name: "Corporate Clean (Executivo)" }).click();
  for (const [rotulo, valor] of [[/Nome Completo/, "Ada Lovelace"], [/Cargo e Setor/, "Engenheira"], [/Site Oficial/, "empresa.example.com"], [/Telefone de Contato/, "11 90000-0000"], [/Código do Crachá/, "324553"], [/Data de Validade/, "01-02-30"]] as const) await page.getByLabel(rotulo).fill(valor);
  for (const setor of ["Obras", "Departamento de Infraestrutura, Segurança e Manutenção Predial", "S".repeat(60)]) {
    await page.getByLabel(/Departamento/).fill(setor);
    const cartao = page.locator(".preview .signature");
    await expect(cartao).toContainText(`SETOR: ${setor}ID: 324553EXP: 01-02-30`);
    const medida = await cartao.evaluate((el) => {
      const linha = (inicio: string) => [...el.querySelectorAll("span")].find((s) => s.textContent!.startsWith(inicio))!.getBoundingClientRect();
      const [s, id, exp, c] = [linha("SETOR:"), linha("ID:"), linha("EXP:"), el.getBoundingClientRect()];
      return { sobra: el.scrollWidth - el.clientWidth, direita: Math.max(s.right, id.right, exp.right) <= c.right, abaixo: id.top >= s.bottom, mesmaLinha: id.top === exp.top && id.right < exp.left };
    });
    expect(medida, setor).toEqual({ sobra: 0, direita: true, abaixo: true, mesmaLinha: true });
  }
});

/* Fim de e2e/celular.pw.ts */
