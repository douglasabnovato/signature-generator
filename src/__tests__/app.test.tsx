/* Testes: URLs seguras, progresso, prévia, troca de produto, cópia e PNG com sucesso e falha, limite do Gmail */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, cleanup, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toPng } from "html-to-image";
import App, { EXAMPLE, initialState } from "../App";
import { CHAVE, lerFormulario } from "../utils/formularioSalvo";
import { GMAIL_LIMIT, calculateProgress, gmailLimitWarning, initialsAvatar, mailtoLink, nameInitials, photoWarning, safeImage, safeUrl, telLink, waLink, waWarning } from "../utils/signatureHelpers";

/* O html-to-image não desenha no jsdom: o teste controla o resultado do toPng (o vi.mock é içado para o topo) */
vi.mock("html-to-image", () => ({ toPng: vi.fn() }));

beforeEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  delete window.goatcounter;
});

describe("regras", () => {
  it("safeUrl aceita só http(s) e completa o esquema", () => {
    expect(safeUrl("empresa.com.br")).toBe("https://empresa.com.br/");
    expect(safeUrl("javascript:alert(1)")).toBe("");
    expect(safeUrl("data:text/html,<b>x</b>")).toBe("");
    expect(safeImage("javascript:alert(1)")).toBe("");
    expect(safeImage("data:image/png;base64,iVBORw0KGgo=")).toMatch(/^data:image\/png/);
  });
  it("safeUrl recusa endereço sem ponto, que o navegador não abre", () => {
    for (const s of ["Apple", "https://apple", "https://apple/loja", "apple.", "apple.c", "www.", "http://localhost", "1.5"]) expect(safeUrl(s), s).toBe("");
    for (const s of ["apple.com", "www.apple.com/br", "https://empresa.com.br:8080/a?b=1", "ação.com.br", "loja.museum"]) expect(safeUrl(s), s).toMatch(/^https:\/\//);
  });
  it("WhatsApp só com dígitos e avatar por iniciais", () => {
    expect(waLink("+55 (11) 90000-0000")).toBe("https://wa.me/5511900000000");
    expect(waLink("123")).toBe("");
    expect(decodeURIComponent(initialsAvatar("Ada Lovelace"))).toContain(">AL<");
  });
  it("WhatsApp: avisa sem DDI, sem DDD ou incompleto, e cala quando o número serve (#151)", () => {
    for (const s of ["(11) 90000-0000", "11 90000-0000", "11 3000-0000", "1 202 555 0100", "011 90000-0000", "0055 11 90000-0000"]) expect(waWarning(s), s).toMatch(/DDI: \+55/);
    for (const s of ["90000-0000", "abc", "+55"]) {
      expect(waWarning(s), s).toMatch(/o link não vai aparecer/);
      expect(waLink(s), s).toBe("");
    }
    expect(waWarning("+55 90000-0000")).toMatch(/Falta o DDD/);
    for (const s of ["", "  ", "55 32 90000-0000", "+55 32 90000-0000", "+55 (11) 3000-0000", "+1 202 555 0100", "+32 470 00 00 00"]) expect(waWarning(s), s).toBe("");
  });
  it("iniciais: emoji simples ou composto fica de fora, e o acento fica com a letra", () => {
    const casos: [string, string][] = [
      ["Ada Lovelace", "AL"], ["Ada", "A"], ["ada maria lovelace", "AM"], ["", "?"], ["   ", "?"],
      ["Ana 🌸", "A"], ["🌸 Ana", "A"], ["🌸 Ana Souza", "AS"], ["🌸Ana Souza", "AS"], ["🌸", "?"],
      ["Ana 👩🏽‍💻", "A"], ["👩🏽‍💻 Ana Souza", "AS"], ["🇧🇷 Ana", "A"],
      ["Érica Ávila", "ÉÁ"], ["érica ávila".normalize("NFD"), "ÉÁ".normalize("NFD")],
      ["(Ana) <Souza>", "AS"], ["3M Brasil", "3B"], ["李 小龙", "李小"],
    ];
    for (const [nome, iniciais] of casos) {
      expect(nameInitials(nome), nome).toBe(iniciais);
      expect(decodeURIComponent(initialsAvatar(nome)), nome).toContain(`>${iniciais}</text>`);
    }
  });
  it("mailto, tel e aviso da foto", () => {
    expect(mailtoLink(" ada@empresa.com.br ")).toBe("mailto:ada@empresa.com.br");
    expect(mailtoLink("ada@empresa")).toBe("");
    expect(mailtoLink("a b@empresa.com")).toBe("");
    expect(telLink("+55 (11) 90000-0000")).toBe("tel:+5511900000000");
    expect(telLink("(11) 90000-0000")).toBe("tel:11900000000");
    expect(telLink("123")).toBe("");
    expect(photoWarning("data:image/png;base64,iVBORw0KGgo=")).toMatch(/base64/);
    expect(photoWarning("http://exemplo.com/f.png")).toMatch(/https/);
    expect(photoWarning("https://exemplo.com/f.png")).toBe("");
  });
  it("progresso conta campos preenchidos", () => {
    expect(calculateProgress({ ...initialState, fullName: "A", phone: "1" })).toBe(50);
    expect(calculateProgress({ ...initialState, withPhoto: true, fullName: "A", phone: "1", position: "B", site: "c" })).toBe(80);
  });
});

/* Preenche os campos obrigatórios */
async function fillRequired(site = "empresa.com.br") {
  await userEvent.type(screen.getByLabelText(/Nome Completo/), "Ada Lovelace");
  await userEvent.type(screen.getByLabelText(/Cargo e Setor/), "Engenheira");
  await userEvent.type(screen.getByLabelText(/Site Oficial/), site);
  await userEvent.type(screen.getByLabelText(/Telefone de Contato/), "11 90000-0000");
}

describe("tela", () => {
  it("mostra progresso e depois a prévia com link saneado", async () => {
    render(<App />);
    expect(screen.getByText(/Preencha os dados obrigatórios no formulário/)).toBeTruthy();
    await userEvent.type(screen.getByLabelText(/Nome Completo/), "Ada");
    expect(screen.getByText("25%")).toBeTruthy();
    expect(screen.getByText(/Complete os campos obrigatórios/)).toBeTruthy();
    await userEvent.clear(screen.getByLabelText(/Nome Completo/));
    await fillRequired("javascript:alert(1)");
    const preview = screen.getByRole("region", { name: "Pré-visualização" });
    expect(preview.textContent).toContain("Ada Lovelace");
    expect(preview.querySelector('a[href^="javascript"]')).toBeNull();
    expect(preview.querySelector("img")).toBeNull();
  });

  it("avisa quando o site ou uma rede está sem o final do endereço, e não monta o link", async () => {
    render(<App />);
    await fillRequired("Apple");
    const site = screen.getByLabelText(/Site Oficial/);
    const preview = screen.getByRole("region", { name: "Pré-visualização" });
    const descricao = (campo: HTMLElement) => document.getElementById(campo.getAttribute("aria-describedby") ?? "")?.textContent ?? "";
    expect(site.getAttribute("aria-invalid")).toBe("true");
    expect(descricao(site)).toContain("empresa.com.br");
    expect(preview.textContent).toContain("Apple");
    expect(preview.querySelector('a[href*="apple"]')).toBeNull();

    await userEvent.type(site, ".com");
    expect(site.getAttribute("aria-invalid")).toBe("false");
    expect(descricao(site)).not.toContain("Use o formato");
    expect(preview.querySelector('a[href="https://apple.com/"]')).not.toBeNull();

    const linkedin = screen.getByLabelText(/Link do LinkedIn/);
    await userEvent.type(linkedin, "ada");
    expect(linkedin.getAttribute("aria-invalid"), "ainda digitando").toBe("false");
    await userEvent.tab();
    expect(linkedin.getAttribute("aria-invalid")).toBe("true");
    expect(descricao(linkedin)).toContain("linkedin.com/in/nome");

    await userEvent.click(screen.getByRole("button", { name: "Limpar campos" }));
    await userEvent.type(site, "App");
    expect(site.getAttribute("aria-invalid"), "limpar recomeça sem aviso").toBe("false");
    expect(preview.querySelector('a[href="https://ada/"]')).toBeNull();
  });

  it("abre com um exemplo identificado, sem botão de copiar ou baixar, que some ao digitar", async () => {
    render(<App />);
    const preview = screen.getByRole("region", { name: "Pré-visualização" });
    expect(preview.textContent).toContain("Exemplo com dados inventados");
    expect(preview.textContent).toContain(EXAMPLE.fullName);
    expect(preview.querySelector(".preview-example")!.hasAttribute("inert")).toBe(true);
    expect(screen.queryByRole("button", { name: /Copiar|Baixar/ })).toBeNull();
    fireEvent.change(document.querySelector<HTMLInputElement>("input[name=productType]")!, { target: { value: "digital-badge" } });
    expect(preview.textContent).toContain("CYBER ID CARD");
    await userEvent.type(screen.getByLabelText(/Nome Completo/), "Ada");
    expect(preview.textContent).not.toContain(EXAMPLE.fullName);
    expect(preview.querySelector(".signature")).toBeNull();
    await userEvent.clear(screen.getByLabelText(/Nome Completo/));
    await fillRequired();
    expect(preview.textContent).toContain("Ada Lovelace");
    expect(preview.innerHTML).not.toContain("example.com");
  });

  it("copiar usa a área de transferência com HTML e avisa falhas", async () => {
    const write = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("negado"));
    Object.assign(navigator, { clipboard: { write } });
    vi.stubGlobal("ClipboardItem", class { constructor(public items: Record<string, Blob>) {} });
    const count = vi.fn();
    window.goatcounter = { count };
    render(<App />);
    await fillRequired();
    await userEvent.click(screen.getByRole("button", { name: "Copiar assinatura" }));
    expect(await screen.findByText(/Assinatura copiada/)).toBeTruthy();
    expect(count).toHaveBeenCalledWith({ path: "assinatura-copiada", title: "assinatura-copiada", event: true });
    expect(screen.getByRole("button", { name: "Copiado!" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Cargo e Setor/), { target: { value: "CTO" } });
    await userEvent.click(screen.getByRole("button", { name: "Copiar assinatura" }));
    expect(await screen.findByText(/Não foi possível copiar/)).toBeTruthy();
  });
});
describe("crachá sem dados inventados (#150)", () => {
  const ESTILOS = ["tech", "corporate", "creative"];
  const cracha = async (estilo: string) => {
    render(<App />);
    await fillRequired();
    fireEvent.change(document.querySelector<HTMLInputElement>("input[name=productType]")!, { target: { value: "digital-badge" } });
    fireEvent.change(document.querySelector<HTMLInputElement>("input[name=template]")!, { target: { value: estilo } });
    return () => document.querySelector(".signature")!.textContent!;
  };
  it.each(ESTILOS)("%s: com os campos vazios ou só com espaço, sai só o que a pessoa preencheu", async (estilo) => {
    const texto = await cracha(estilo);
    const titulo = { tech: "CYBER ID CARD", corporate: "CREDENCIAL EXECUTIVA", creative: "CREATIVE CREW" }[estilo];
    expect(texto()).toBe(`${titulo}Ada LovelaceEngenheira`);
    for (const campo of [/Código do Crachá/, /Data de Validade/, /Departamento/]) fireEvent.change(screen.getByLabelText(campo), { target: { value: "  " } });
    expect(texto()).toBe(`${titulo}Ada LovelaceEngenheira`);
  });
  it.each(ESTILOS)("%s: cada campo preenchido aparece sozinho, sem rótulo solto", async (estilo) => {
    const texto = await cracha(estilo);
    const campos: [RegExp, string, string][] = [[/Código do Crachá/, "777", "ID: 777"], [/Data de Validade/, "01-02-30", "EXP: 01-02-30"], [/Departamento/, "Obras", estilo === "corporate" ? "SETOR: Obras" : "Obras"]];
    for (const [rotulo, valor, esperado] of campos) {
      fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } });
      expect(texto()).toContain(esperado);
      expect(texto().match(/ID:|EXP:|SETOR:/g) ?? []).toEqual(esperado.match(/ID:|EXP:|SETOR:/g) ?? []);
      fireEvent.change(screen.getByLabelText(rotulo), { target: { value: "" } });
    }
  });
});

describe("formulário guardado no navegador (#105, #156)", () => {
  const valor = (rotulo: RegExp) => (screen.getByLabelText(rotulo) as HTMLInputElement).value;
  const recarregar = () => { cleanup(); render(<App />); };
  /* Fechar a aba esvazia o sessionStorage; o localStorage fica */
  const fecharEAbrir = () => { sessionStorage.clear(); recarregar(); };
  const caixa = () => screen.getByRole("checkbox", { name: "Lembrar neste navegador" }) as HTMLInputElement;
  const GUARDADO = /guardados neste navegador, e quem usar este computador pode vê-los/;
  const DESTA_ABA = /ficam só nesta aba/;

  it("volta preenchido, com o modelo escolhido, a foto e a prévia pronta", async () => {
    render(<App />);
    expect(localStorage.length + sessionStorage.length, "nada guardado antes de digitar").toBe(0);
    await fillRequired();
    fireEvent.change(document.querySelector<HTMLInputElement>("input[name=productType]")!, { target: { value: "digital-badge" } });
    fireEvent.change(document.querySelector<HTMLInputElement>("input[name=template]")!, { target: { value: "creative" } });
    await userEvent.type(screen.getByLabelText(/Código do Crachá/), "324553");
    await userEvent.click(screen.getByLabelText("Sem foto"));
    fireEvent.change(screen.getByLabelText(/Link da Foto/), { target: { value: "https://exemplo.com/f.png" } });
    recarregar();
    expect([valor(/Nome Completo/), valor(/Cargo e Setor/), valor(/Site Oficial/), valor(/Telefone de Contato/), valor(/Código do Crachá/), valor(/Link da Foto/)])
      .toEqual(["Ada Lovelace", "Engenheira", "empresa.com.br", "11 90000-0000", "324553", "https://exemplo.com/f.png"]);
    expect(document.querySelector<HTMLInputElement>("input[name=template]")!.value).toBe("creative");
    expect(screen.getByRole("button", { name: "Copiar assinatura" })).toBeTruthy();
    expect(screen.getByText(DESTA_ABA)).toBeTruthy();
  });

  it("sem a caixa marcada, que é o padrão, os dados somem ao fechar a aba", async () => {
    render(<App />);
    expect(caixa().checked).toBe(false);
    await fillRequired();
    expect(localStorage.length, "nada fica no navegador").toBe(0);
    fecharEAbrir();
    expect(valor(/Nome Completo/)).toBe("");
  });

  it("com a caixa marcada, os dados e a escolha voltam depois de fechar; desmarcar apaga na hora", async () => {
    render(<App />);
    await fillRequired();
    await userEvent.click(caixa());
    expect(screen.getByText(GUARDADO)).toBeTruthy();
    expect(sessionStorage.length, "uma cópia só").toBe(0);
    fecharEAbrir();
    expect(valor(/Nome Completo/)).toBe("Ada Lovelace");
    expect(caixa().checked).toBe(true);

    await userEvent.click(caixa());
    expect(localStorage.length).toBe(0);
    expect(valor(/Nome Completo/), "a tela não perde o que foi digitado").toBe("Ada Lovelace");
    recarregar();
    expect([valor(/Nome Completo/), caixa().checked]).toEqual(["Ada Lovelace", false]);
    fecharEAbrir();
    expect(valor(/Nome Completo/)).toBe("");
  });

  it("quem já tinha dados guardados antes da caixa não perde nada, e a caixa aparece marcada", async () => {
    localStorage.setItem(CHAVE, JSON.stringify({ fullName: "Ada Lovelace" }));
    render(<App />);
    expect([valor(/Nome Completo/), caixa().checked]).toEqual(["Ada Lovelace", true]);
    expect(screen.getByText(GUARDADO)).toBeTruthy();
    fecharEAbrir();
    expect(valor(/Nome Completo/)).toBe("Ada Lovelace");
  });

  it("apagado em outra aba, esta deixa de lembrar e não grava de novo", async () => {
    localStorage.setItem(CHAVE, JSON.stringify({ fullName: "Ada" }));
    render(<App />);
    /* A chave continua lá: é o que esta aba regravou ao abrir, depois de a outra apagar */
    fireEvent(window, new StorageEvent("storage", { key: CHAVE, newValue: null, storageArea: sessionStorage }));
    expect([caixa().checked, localStorage.length], "o aviso do sessionStorage não conta").toEqual([true, 1]);
    fireEvent(window, new StorageEvent("storage", { key: CHAVE, newValue: null, storageArea: localStorage }));
    expect(localStorage.length).toBe(0);
    await userEvent.type(screen.getByLabelText(/Nome Completo/), " Lovelace");
    expect([valor(/Nome Completo/), caixa().checked, localStorage.length]).toEqual(["Ada Lovelace", false, 0]);
  });

  it("os dados desta aba valem antes dos guardados por outra, e continuam depois de recarregar", async () => {
    render(<App />);
    await userEvent.type(screen.getByLabelText(/Nome Completo/), "Grace Hopper");
    localStorage.setItem(CHAVE, JSON.stringify({ fullName: "Ada Lovelace" }));
    recarregar();
    expect([valor(/Nome Completo/), caixa().checked]).toEqual(["Grace Hopper", false]);
    expect(localStorage.getItem(CHAVE), "o da outra aba não é apagado").toContain("Ada Lovelace");
  });

  it("com o armazenamento bloqueado, o app abre, avisa, desativa a caixa e o Limpar não quebra", async () => {
    for (const lugar of ["localStorage", "sessionStorage"] as const) vi.spyOn(window, lugar, "get").mockImplementation(() => { throw new DOMException("bloqueado", "SecurityError"); });
    render(<App />);
    await fillRequired();
    expect(screen.getByText(/não deixou guardar os dados/)).toBeTruthy();
    expect([caixa().disabled, caixa().checked]).toEqual([true, false]);
    expect(screen.getByRole("region", { name: "Pré-visualização" }).textContent).toContain("Ada Lovelace");
    fireEvent(window, new StorageEvent("storage", { key: CHAVE, newValue: null }));
    await userEvent.click(screen.getByRole("button", { name: "Limpar campos" }));
    expect(valor(/Nome Completo/)).toBe("");
  });

  it.each([["sem a caixa", false], ["com a caixa", true]])("Limpar campos apaga também o que foi guardado, %s", async (_, marcar) => {
    render(<App />);
    await fillRequired();
    if (marcar) await userEvent.click(caixa());
    expect((marcar ? localStorage : sessionStorage).getItem(CHAVE)).toContain("Ada Lovelace");
    await userEvent.click(screen.getByRole("button", { name: "Limpar campos" }));
    expect(localStorage.length + sessionStorage.length).toBe(0);
    expect(caixa().checked, "a escolha não passa para a próxima pessoa").toBe(false);
    recarregar();
    expect(valor(/Nome Completo/)).toBe("");
    expect(screen.getByText("Exemplo com dados inventados")).toBeTruthy();
  });

  /* Desfazer o "Limpar campos" (#155) */
  const limpar = () => fireEvent.click(screen.getByRole("button", { name: "Limpar campos" }));
  const botaoDesfazer = () => screen.queryByRole("button", { name: "Desfazer" });
  const passar = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

  it.each([["sem a caixa", false], ["com a caixa", true]])("Desfazer devolve os campos, o modelo, a foto e os avisos, e volta a guardar, %s (#155)", async (_, marcar) => {
    const lugar = () => (marcar ? localStorage : sessionStorage).getItem(CHAVE);
    localStorage.setItem(CHAVE, JSON.stringify({ fullName: "Ada Lovelace", email: "ada@", productType: "digital-badge", template: "creative", withPhoto: true, photo: "https://empresa.example.com/f.png" }));
    render(<App />);
    if (!marcar) fireEvent.click(caixa());
    const antes = lugar();
    expect(antes).toContain("Ada Lovelace");
    limpar();
    expect(screen.getByRole("alert").textContent).toBe("Campos limpos.Desfazer");
    expect([localStorage.length + sessionStorage.length, valor(/Nome Completo/), caixa().checked]).toEqual([0, "", false]);
    botaoDesfazer()!.focus();
    fireEvent.click(botaoDesfazer()!);
    expect([valor(/Nome Completo/), valor(/Link da Foto/), caixa().checked]).toEqual(["Ada Lovelace", "https://empresa.example.com/f.png", marcar]);
    expect(screen.getByText("Creative Neon (Estilo Moderno)")).toBeTruthy();
    expect(screen.getByText(/Use o formato nome@empresa/)).toBeTruthy();
    expect(lugar()).toBe(antes);
    expect((marcar ? sessionStorage : localStorage).length).toBe(0);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Limpar campos" }));
  });

  describe("o aviso de Desfazer", () => {
    beforeEach(() => {
      sessionStorage.setItem(CHAVE, JSON.stringify({ fullName: "Ada Lovelace" }));
      vi.useFakeTimers();
      render(<App />);
      limpar();
    });
    afterEach(() => { vi.useRealTimers(); });

    it("some em 8 segundos, sem deixar nada guardado, mesmo ao trocar de janela", () => {
      passar(7000);
      expect(botaoDesfazer()).toBeTruthy();
      fireEvent.blur(window);
      passar(1000);
      passar(1000);
      expect(botaoDesfazer()).toBeNull();
      expect([localStorage.length + sessionStorage.length, valor(/Nome Completo/)]).toEqual([0, ""]);
    });

    it("espera com o foco ou o mouse nele, e conta de novo quando os dois saem", () => {
      const aviso = screen.getByRole("alert");
      fireEvent.mouseEnter(aviso.parentElement!);
      passar(20000);
      act(() => botaoDesfazer()!.focus());
      fireEvent.mouseLeave(aviso.parentElement!);
      passar(20000);
      expect(botaoDesfazer(), "o mouse saiu, o foco ficou").toBeTruthy();
      act(() => botaoDesfazer()!.blur());
      passar(7000);
      expect(botaoDesfazer()).toBeTruthy();
      passar(1000);
      passar(1000);
      expect(botaoDesfazer()).toBeNull();
    });

    it("Esc fecha, e o foco volta ao Limpar campos", () => {
      act(() => botaoDesfazer()!.focus());
      fireEvent.keyDown(botaoDesfazer()!, { key: "Escape" });
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Limpar campos" }));
      passar(1000);
      expect(botaoDesfazer()).toBeNull();
    });

    it("digitar de novo fecha o aviso, para o Desfazer não apagar o que é novo", () => {
      fireEvent.change(screen.getByLabelText(/Nome Completo/), { target: { value: "Grace" } });
      passar(1000);
      expect(botaoDesfazer()).toBeNull();
      expect(valor(/Nome Completo/)).toBe("Grace");
    });

    it("limpar outra vez, com tudo vazio, não troca a cópia", () => {
      expect(screen.getByRole("button", { name: "Limpar campos" }).getAttribute("aria-disabled")).toBe("true");
      limpar();
      fireEvent.click(botaoDesfazer()!);
      expect(valor(/Nome Completo/)).toBe("Ada Lovelace");
    });
  });

  it("apagado em outra aba, o Desfazer devolve os campos, mas não volta a lembrar (#155)", () => {
    localStorage.setItem(CHAVE, JSON.stringify({ fullName: "Ada Lovelace" }));
    render(<App />);
    limpar();
    fireEvent(window, new StorageEvent("storage", { key: CHAVE, newValue: null, storageArea: localStorage }));
    fireEvent.click(botaoDesfazer()!);
    expect([valor(/Nome Completo/), caixa().checked, localStorage.length]).toEqual(["Ada Lovelace", false, 0]);
  });

  it("um endereço errado volta com o aviso, sem esperar a pessoa passar pelo campo", async () => {
    render(<App />);
    await userEvent.type(screen.getByLabelText(/E-mail profissional/), "ada@");
    recarregar();
    expect(screen.getByText(/Use o formato nome@empresa/)).toBeTruthy();
  });

  it.each([
    ["texto que não é JSON", "{quebrado"], ["nulo", "null"], ["lista", "[1]"],
    ["tipos e modelos errados", JSON.stringify({ fullName: 7, phone: null, withPhoto: "sim", productType: "toString", template: "tech", copied: true, extra: "x" })],
  ])("conteúdo estranho guardado (%s) não quebra a página", (_, texto) => {
    localStorage.setItem(CHAVE, texto);
    expect(lerFormulario(initialState, { "email-signature": [["classic", ""]] })).toEqual(initialState);
    render(<App />);
    expect(valor(/Nome Completo/)).toBe("");
    expect(screen.getByText("Exemplo com dados inventados")).toBeTruthy();
  });

  it("se o navegador não deixa guardar, o app funciona e avisa", async () => {
    localStorage.setItem(CHAVE, JSON.stringify({ fullName: "Versão antiga" }));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("cheio", "QuotaExceededError"); });
    render(<App />);
    /* Sem limpar o nome: o formulário vazio apagaria a chave por outro caminho e esconderia a falha */
    await fillRequired();
    expect(localStorage.getItem(CHAVE), "a versão antiga não fica para voltar depois").toBeNull();
    expect(screen.getByRole("region", { name: "Pré-visualização" }).textContent).toContain("Ada Lovelace");
    expect(screen.getByRole("status").textContent, "anunciado ao leitor de tela (#155)").toMatch(/não deixou guardar os dados/);
    expect(screen.queryByText(GUARDADO)).toBeNull();
    expect(caixa().disabled, "marcada, ainda dá para desmarcar").toBe(false);
  });
});

describe("e-mail e foto", () => {
  it("valida o e-mail e o leva para a prévia", async () => {
    render(<App />);
    await fillRequired();
    const email = screen.getByLabelText(/E-mail profissional/);
    await userEvent.type(email, "ada@");
    expect(screen.queryByText(/Use o formato nome@empresa/), "ainda digitando").toBeNull();
    await userEvent.tab();
    expect(screen.getByText(/Use o formato nome@empresa/)).toBeTruthy();
    await userEvent.type(email, "empresa.com.br");
    const preview = screen.getByRole("region", { name: "Pré-visualização" });
    expect(preview.querySelector('a[href="mailto:ada@empresa.com.br"]')).toBeTruthy();
    expect(preview.querySelector('a[href="tel:11900000000"]')).toBeTruthy();
  });

  it("avisa quando a foto da assinatura é base64", async () => {
    render(<App />);
    await fillRequired();
    await userEvent.click(screen.getByLabelText("Sem foto"));
    fireEvent.change(screen.getByLabelText(/Link da Foto/), { target: { value: "data:image/png;base64,iVBORw0KGgo=" } });
    expect(screen.getByText(/pode não aparecer no Gmail/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Link da Foto/), { target: { value: "https://exemplo.com/f.png" } });
    expect(screen.queryByText(/pode não aparecer no Gmail/)).toBeNull();
  });
});
describe("PNG e limite do Gmail", () => {
  it("baixa o PNG, registra o evento e avisa quando o toPng falha", async () => {
    const png = vi.mocked(toPng);
    png.mockResolvedValueOnce("data:image/png;base64,iVBORw0KGgo=").mockRejectedValueOnce(new Error("CORS"));
    const count = vi.fn();
    window.goatcounter = { count };
    /* O jsdom não navega: troca o clique do link de download por um registro do nome do arquivo */
    const nomes: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      nomes.push(this.download);
    });
    render(<App />);
    await fillRequired();
    const baixar = screen.getByRole("button", { name: "Baixar como imagem (PNG)" });
    await userEvent.click(baixar);
    expect(await screen.findByText("Imagem PNG baixada.")).toBeTruthy();
    expect(png).toHaveBeenCalledTimes(1);
    expect(count).toHaveBeenCalledWith({ path: "assinatura-baixada", title: "assinatura-baixada", event: true });
    count.mockClear();
    await userEvent.click(baixar);
    expect(await screen.findByText(/Não foi possível gerar a imagem/)).toBeTruthy();
    expect(png).toHaveBeenCalledTimes(2);
    expect(count).not.toHaveBeenCalled();
    expect(nomes).toEqual(["email-signature-ada-lovelace.png"]);
  });

  it("mostra a espera enquanto gera o PNG e não aceita um segundo clique", async () => {
    let terminar: (url: string) => void = () => {};
    vi.mocked(toPng).mockReset().mockImplementationOnce(() => new Promise<string>((ok) => { terminar = ok; }));
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    render(<App />);
    await fillRequired();
    await userEvent.click(screen.getByRole("button", { name: "Baixar como imagem (PNG)" }));
    const esperando = screen.getByRole("button", { name: "Gerando imagem…" }) as HTMLButtonElement;
    expect(esperando.disabled).toBe(true);
    expect(esperando.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(esperando);
    expect(toPng).toHaveBeenCalledTimes(1);
    terminar("data:image/png;base64,iVBORw0KGgo=");
    expect(await screen.findByText("Imagem PNG baixada.")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Baixar como imagem (PNG)" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("mostra o tamanho do HTML e avisa acima de 10.000 caracteres", async () => {
    expect(gmailLimitWarning(GMAIL_LIMIT)).toBe("");
    expect(gmailLimitWarning(GMAIL_LIMIT + 1)).toMatch(/limite de 10\.000.*Encurte/);
    expect(gmailLimitWarning(GMAIL_LIMIT + 1, true)).toMatch(/limite de 10\.000.*link https/);
    render(<App />);
    await fillRequired();
    const tamanho = screen.getByText(/Tamanho do HTML copiado/);
    const atual = Number(tamanho.textContent!.match(/copiado: ([\d.]+)/)![1].replace(/\./g, ""));
    const copiado = document.querySelector(".signature")!.outerHTML.length;
    expect(atual).toBe(copiado);
    expect(screen.queryByText(/passa do limite/)).toBeNull();
    await userEvent.click(screen.getByLabelText("Sem foto"));
    const foto = screen.getByLabelText(/Link da Foto/);
    fireEvent.change(foto, { target: { value: `data:image/png;base64,${"A".repeat(12000)}` } });
    expect(screen.getByText(/passa do limite de 10\.000 caracteres do Gmail/)).toBeTruthy();
    fireEvent.change(foto, { target: { value: "https://exemplo.com/f.png" } });
    expect(screen.queryByText(/passa do limite/)).toBeNull();
  });

  it("não mostra o tamanho do Gmail no crachá", async () => {
    render(<App />);
    await fillRequired();
    fireEvent.change(document.querySelector<HTMLInputElement>("input[name=productType]")!, { target: { value: "digital-badge" } });
    expect(screen.queryByText(/Tamanho do HTML copiado/)).toBeNull();
  });
});
/* Fim de app.test.tsx */
