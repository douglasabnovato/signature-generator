/* Digital Identity Suite: formulário à esquerda e prévia ao vivo à direita, com cópia e download em PNG */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AppBar, Box, Button, ButtonGroup, Checkbox, Container, FormControlLabel, Grid, MenuItem, Paper, Snackbar, Alert,
  Switch, TextField, Toolbar, Typography,
} from "@mui/material";
import { CheckOutlined, ContentCopyOutlined, DownloadOutlined, Brightness4Outlined, Brightness7Outlined } from "@mui/icons-material";
import { toPng } from "html-to-image";
import Signature from "./components/Signature";
import CircularProgressWithLabel from "./components/CircularProgressWithLabel";
import { SignatureData, ProductType } from "./types/signature";
import { GMAIL_LIMIT, calculateProgress, gmailLimitWarning, hasRequiredData, linkWarning, mailtoLink, photoWarning, safeImage, waWarning } from "./utils/signatureHelpers";
import { CHAVE, apagarGuardado, doLocalStorage, guardarFormulario, lembrando, lerFormulario } from "./utils/formularioSalvo";
import "./App.css";
import { trackEvent } from "./utils/metrics";

export const initialState: SignatureData = {
  productType: "email-signature",
  template: "classic",
  fullName: "",
  position: "",
  site: "",
  phone: "",
  email: "",
  photo: "",
  withPhoto: false,
  copied: false,
  linkedinUrl: "",
  githubUrl: "",
  instagramUrl: "",
  facebookUrl: "",
  whatsappNumber: "",
  twitterUrl: "",
  youtubeUrl: "",
  badgeId: "",
  badgeExpiration: "",
  department: "",
  specialties: ["PREDIAL", "INDUSTRIAL", "RESIDENCIAL", "MANUTENÇÃO"],
};

/* Dados inventados da prévia de exemplo: aparecem só enquanto nenhum campo obrigatório foi preenchido.
   O telefone e o domínio são de demonstração; o exemplo não pode ser copiado nem baixado */
export const EXAMPLE = {
  fullName: "Nome da Pessoa",
  position: "Cargo na Empresa",
  site: "empresa.example.com",
  phone: "(00) 00000-0000",
  email: "nome@empresa.example.com",
  linkedinUrl: "https://example.com/linkedin",
  githubUrl: "https://example.com/github",
  badgeId: "324553",
  badgeExpiration: "31-12-28",
  department: "Equipe",
} as const;

const TEMPLATES: Record<ProductType, [string, string][]> = {
  "email-signature": [["classic", "Clássico (Divisor Vertical)"], ["modern", "Moderno (Card Destaque)"], ["minimalist", "Minimalista (Barra Lateral)"]],
  "digital-badge": [["tech", "Tech Cyber (Frente/Verso com QR)"], ["corporate", "Corporate Clean (Executivo)"], ["creative", "Creative Neon (Estilo Moderno)"]],
  "digital-business-card": [["mobile-app", "Mobile App (Estilo Smartphone)"], ["horizontal-banner", "Banner Horizontal (Corporativo)"], ["sleek-dark", "Sleek Dark (Minimalista Escuro)"]],
};

const REQUIRED: [keyof SignatureData, string, string?][] = [
  ["fullName", "Nome Completo"],
  ["position", "Cargo e Setor"],
  ["site", "Site Oficial da Empresa", "url"],
  ["phone", "Telefone de Contato", "tel"],
];
const BADGE: [keyof SignatureData, string][] = [
  ["badgeId", "Código do Crachá (ID ex: 324553)"],
  ["badgeExpiration", "Data de Validade (EXP ex: 31-12-28)"],
  ["department", "Departamento / Setor"],
];
const SOCIAL: [keyof SignatureData, string][] = [
  ["linkedinUrl", "Link do LinkedIn"],
  ["githubUrl", "Link do GitHub"],
  ["instagramUrl", "Link do Instagram"],
  ["whatsappNumber", "Número do WhatsApp (com DDI e DDD)"],
  ["youtubeUrl", "Link do Canal no YouTube"],
];

/* Copia a prévia como HTML rico (e texto) para colar no cliente de e-mail; recorre ao execCommand em navegadores antigos */
async function copySignature(node: HTMLElement): Promise<void> {
  const html = node.outerHTML;
  if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
    await navigator.clipboard.write([new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([node.innerText], { type: "text/plain" }),
    })]);
    return;
  }
  const range = document.createRange();
  range.selectNode(node);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
  const ok = document.execCommand("copy");
  sel?.removeAllRanges();
  if (!ok) throw new Error("copy failed");
}

/* Exemplo de endereço no aviso de cada rede; o site usa o padrão de linkWarning */
const EXEMPLO_LINK: Partial<Record<keyof SignatureData, string>> = {
  linkedinUrl: "linkedin.com/in/nome",
  githubUrl: "github.com/nome",
  instagramUrl: "instagram.com/nome",
  youtubeUrl: "youtube.com/@canal",
};

/* Tempo do "Desfazer" na tela. Ele para com o foco ou o mouse no aviso, e recomeça inteiro depois (#155) */
const TEMPO_DESFAZER = 8000;

function App() {
  const [state, setState] = useState<SignatureData>(() => lerFormulario(initialState, TEMPLATES));
  /* A cada mudança, o navegador guarda o formulário: nesta aba ou, com a caixa marcada, até a pessoa apagar (#105, #156) */
  const [lembrar, setLembrar] = useState(lembrando);
  const [guardado, setGuardado] = useState(true);
  useEffect(() => setGuardado(guardarFormulario(state, initialState, lembrar)), [state, lembrar]);
  /* Apagado em outra aba: esta também deixa de lembrar. Apaga de novo porque, ao abrir, ela pode ter
     regravado o que leu bem na hora em que a outra apagava */
  useEffect(() => {
    const aoMudar = (e: StorageEvent) => {
      if ((e.key !== CHAVE && e.key !== null) || e.newValue !== null || !doLocalStorage(e)) return;
      apagarGuardado(["localStorage"]);
      setLembrar(false);
      setCopia((c) => c && { ...c, lembrar: false });
    };
    window.addEventListener("storage", aoMudar);
    return () => window.removeEventListener("storage", aoMudar);
  }, []);
  const handleLembrar = (marcada: boolean) => {
    if (!marcada) apagarGuardado(["localStorage"]);
    setLembrar(marcada);
    setCopia(null);
  };
  /* Volta tudo ao início, também a caixa: em computador compartilhado, a escolha de uma pessoa não passa para a próxima */
  const limpar = () => {
    if (pristine) return;
    setCopia({ state: { ...state, copied: false }, lembrar, tocado });
    setToast((t) => ({ ...t, open: false }));
    apagarGuardado();
    setState(initialState);
    setLembrar(false);
    setTocado({});
  };
  /* O que o "Limpar campos" tirou, só na memória desta página: some com o aviso, ao editar ou ao recarregar (#155) */
  const [copia, setCopia] = useState<{ state: SignatureData; lembrar: boolean; tocado: Record<string, boolean> } | null>(null);
  const limparRef = useRef<HTMLButtonElement>(null);
  const desfazerRef = useRef<HTMLButtonElement>(null);
  /* O aviso some com o foco dentro: ele volta ao "Limpar campos", de onde a pessoa veio */
  const fecharDesfazer = () => {
    if (document.activeElement === desfazerRef.current) limparRef.current?.focus();
    setCopia(null);
  };
  /* O MUI conta de novo quando só um dos dois sai: com o foco ainda no aviso, ou o mouse em cima, ele fica. Fora da janela, não há foco */
  const aoFechar = (motivo: string) => {
    const aviso = desfazerRef.current?.closest(".MuiSnackbar-root");
    const emUso = aviso?.matches(":hover") || (document.hasFocus() && aviso?.contains(document.activeElement));
    if (motivo === "clickaway" || (motivo === "timeout" && emUso)) return;
    fecharDesfazer();
  };
  const desfazer = () => {
    if (!copia) return;
    setState(copia.state);
    setLembrar(copia.lembrar);
    setTocado(copia.tocado);
    fecharDesfazer();
  };
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({ open: false, message: "", severity: "success" });
  const [dark, setDark] = useState(true);
  /* Campos de que a pessoa já saiu: o aviso de formato só aparece depois disso, para não acusar erro no meio da digitação.
     O que voltou preenchido conta como já visitado */
  const [tocado, setTocado] = useState<Record<string, boolean>>(() => Object.fromEntries(Object.entries(state).map(([k, v]) => [k, v !== ""])));
  const handleBlur = (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name } = event.target;
    setTocado((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
  };
  const previewRef = useRef<HTMLDivElement>(null);
  const [htmlLength, setHtmlLength] = useState(0);
  const [gerando, setGerando] = useState(false);

  /* Atualiza um campo; trocar o produto escolhe o primeiro modelo dele; qualquer edição desfaz o "Copiado" */
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, type, checked, value } = event.target;
    const key = name as keyof SignatureData;
    setCopia(null);
    setState((prev) => {
      const next = { ...prev, [key]: type === "checkbox" ? checked : value, copied: false } as SignatureData;
      if (key === "productType") next.template = TEMPLATES[value as ProductType][0][0] as SignatureData["template"];
      return next;
    });
  };

  const notify = (message: string, severity: "success" | "error" = "success") => setToast({ open: true, message, severity });

  /* Copia a prévia */
  const handleCopy = async () => {
    const node = document.querySelector<HTMLElement>(".signature");
    if (!node) return;
    try {
      await copySignature(node);
      setState((p) => ({ ...p, copied: true }));
      trackEvent("assinatura-copiada");
      notify("Assinatura copiada. Cole nas configurações de assinatura do seu e-mail.");
    } catch {
      notify("Não foi possível copiar. Selecione a prévia e use Ctrl+C.", "error");
    }
  };

  /* Baixa a prévia como PNG */
  const handleDownload = async () => {
    const node = document.querySelector<HTMLElement>(".signature");
    if (!node || gerando) return;
    setGerando(true);
    /* No celular a foto da prévia é menor (App.css); o PNG sai com o tamanho cheio (#134) */
    node.classList.add("signature-export");
    try {
      const dataUrl = await toPng(node, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `${state.productType}-${(state.fullName || "identidade").trim().replace(/\s+/g, "-").toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();
      trackEvent("assinatura-baixada");
      notify("Imagem PNG baixada.");
    } catch {
      notify("Não foi possível gerar a imagem (a foto pode estar em um site que bloqueia cópia). Tente outra URL de foto.", "error");
    } finally {
      node.classList.remove("signature-export");
      setGerando(false);
    }
  };

  const progress = calculateProgress(state);
  const ready = hasRequiredData(state);
  const photoInvalid = state.withPhoto && state.photo.trim() !== "" && !safeImage(state.photo);
  const photoHint = state.withPhoto && !photoInvalid && state.productType === "email-signature" ? photoWarning(state.photo) : "";
  const emailInvalid = Boolean(tocado.email) && state.email.trim() !== "" && !mailtoLink(state.email);
  const pristine = JSON.stringify(state) === JSON.stringify(initialState);
  const isEmail = state.productType === "email-signature";

  /* Mede o HTML que "Copiar" leva para a área de transferência (o mesmo outerHTML), para o aviso do limite do Gmail */
  useLayoutEffect(() => {
    const node = previewRef.current?.querySelector<HTMLElement>(".signature");
    setHtmlLength(node ? node.outerHTML.length : 0);
  }, [state]);
  const gmailWarning = isEmail ? gmailLimitWarning(htmlLength, state.withPhoto && /^data:/i.test(state.photo.trim())) : "";
  const field = (key: keyof SignatureData, label: string, type = "text", required = false) => {
    const whatsapp = key === "whatsappNumber";
    const comAviso = type === "url" || whatsapp;
    const valor = state[key] as string;
    const aviso = !comAviso || !tocado[key] ? "" : whatsapp ? waWarning(valor) : linkWarning(valor, EXEMPLO_LINK[key]);
    return (
      <TextField key={key} fullWidth margin="dense" required={required} label={label} name={key} type={type}
        value={valor} onChange={handleChange} onBlur={comAviso ? handleBlur : undefined}
        error={Boolean(aviso)} helperText={comAviso ? aviso || " " : undefined} />
    );
  };

  return (
    <Container component="main" maxWidth="lg" sx={{ mt: 3, mb: 5 }}>
      <AppBar position="static" component="header" sx={{ borderRadius: 2, mb: 3 }}>
        <Toolbar><Typography variant="h6" component="h1">Digital Identity Suite — Gerador Profissional</Typography></Toolbar>
      </AppBar>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper component="section" aria-label="Dados" sx={{ p: 3 }}>
            <Box component="form" noValidate autoComplete="off" onSubmit={(e) => e.preventDefault()}>
              {/* No celular a prévia fica abaixo do formulário: este atalho leva até ela sem rolar tudo */}
              <Button href="#previa" variant="outlined" fullWidth sx={{ display: { md: "none" }, minHeight: 44, mb: 1 }}>
                {ready ? "Ver a minha prévia" : "Ver a prévia"}
              </Button>
              <TextField select fullWidth margin="dense" label="Produto de Identidade Digital" name="productType" value={state.productType} onChange={handleChange}>
                <MenuItem value="email-signature">Assinatura de E-mail</MenuItem>
                <MenuItem value="digital-badge">Crachá Digital (ID Card)</MenuItem>
                <MenuItem value="digital-business-card">Cartão de Visitas Digital</MenuItem>
              </TextField>
              <TextField select fullWidth margin="dense" label="Estilo do Design (Template)" name="template" value={state.template} onChange={handleChange}>
                {TEMPLATES[state.productType].map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
              </TextField>
              {REQUIRED.map(([k, l, t]) => field(k, l, t, true))}
              <TextField fullWidth margin="dense" label="E-mail profissional (opcional)" name="email" type="email" value={state.email} onChange={handleChange} onBlur={handleBlur}
                error={emailInvalid} helperText={emailInvalid ? "Use o formato nome@empresa.com.br." : "Vira um link mailto: na assinatura."} />
              {state.productType === "digital-badge" && BADGE.map(([k, l]) => field(k, l))}
              {SOCIAL.map(([k, l]) => field(k, l, k === "whatsappNumber" ? "tel" : "url"))}
              <FormControlLabel control={<Switch checked={state.withPhoto} onChange={handleChange} name="withPhoto" />} label={state.withPhoto ? "Foto habilitada" : "Sem foto"} />
              {state.withPhoto && (
                <TextField fullWidth margin="dense" required label="Link da Foto de Perfil" name="photo" value={state.photo} onChange={handleChange}
                  error={photoInvalid} helperText={photoInvalid ? "Use um link https:// para uma imagem (ou uma imagem em base64)." : photoHint || " "}
                  slotProps={{ formHelperText: { sx: photoHint ? { color: "#92400e" } : undefined } }} />
              )}
              <FormControlLabel sx={{ display: "flex", width: "fit-content", minHeight: 44, ml: "-6px", mr: 0 }} label="Lembrar neste navegador"
                control={<Checkbox checked={lembrar} disabled={!guardado && !lembrar} sx={{ p: 0.75, mr: 1 }} onChange={(e) => handleLembrar(e.target.checked)} slotProps={{ input: { "aria-describedby": "regra-guardar" } }} />} />
              {/* role="status": o leitor de tela também ouve quando o navegador para de guardar (#155) */}
              <Typography id="regra-guardar" role="status" variant="caption" component="p" sx={{ mt: 0.5, color: "#475569" }}>
                {!guardado
                  ? "Este navegador não deixou guardar os dados: eles somem ao fechar ou recarregar a página."
                  : lembrar
                    ? "Os dados ficam guardados neste navegador, e quem usar este computador pode vê-los. Desmarque a caixa ou limpe os campos para apagá-los."
                    : "Os dados ficam só nesta aba. Em computador compartilhado, use Limpar campos ao terminar."}
              </Typography>
              {/* aria-disabled, e não disabled: depois de limpar, o foco fica aqui, e o próximo Tab chega ao "Desfazer" */}
              <Button ref={limparRef} aria-disabled={pristine} disableRipple={pristine} onClick={limpar} color="secondary"
                sx={{ mt: 1, minHeight: 44, "&[aria-disabled=true]": { color: "text.disabled", cursor: "default", bgcolor: "transparent" } }}>Limpar campos</Button>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Paper component="section" id="previa" tabIndex={-1} aria-label="Pré-visualização" sx={{ p: 3, position: { md: "sticky" }, top: { md: 16 }, scrollMarginTop: 8 }}>
            {ready ? (
              <>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5, gap: 1, flexWrap: "wrap" }}>
                  <Typography variant="overline" component="h2" sx={{ color: "#475569" }}>Pré-visualização</Typography>
                  <ButtonGroup size="small" variant="outlined" aria-label="Fundo da prévia">
                    <Button aria-pressed={dark} variant={dark ? "contained" : "outlined"} onClick={() => setDark(true)} startIcon={<Brightness4Outlined />}>Escuro</Button>
                    <Button aria-pressed={!dark} variant={!dark ? "contained" : "outlined"} onClick={() => setDark(false)} startIcon={<Brightness7Outlined />}>Claro</Button>
                  </ButtonGroup>
                </Box>
                <Box ref={previewRef} className={dark ? "preview preview-dark" : "preview preview-light"}>
                  <Signature {...state} photo={state.withPhoto ? state.photo : "no-photo"} />
                </Box>
                {isEmail && state.template === "classic" && state.withPhoto && (
                  <Typography className="nota-foto-previa" variant="caption" component="p" sx={{ mt: 1, color: "#475569" }}>
                    No e-mail e no PNG, a foto fica ao lado do nome.
                  </Typography>
                )}
                {isEmail && htmlLength > 0 && (
                  <Typography variant="caption" component="p" sx={{ mt: 1, color: "#475569" }}>
                    Tamanho do HTML copiado: {htmlLength.toLocaleString("pt-BR")} de {GMAIL_LIMIT.toLocaleString("pt-BR")} caracteres (limite do Gmail, estimativa).
                  </Typography>
                )}
                {gmailWarning && <Alert severity="warning" sx={{ mt: 1 }}>{gmailWarning}</Alert>}
                <Box sx={{ display: "flex", gap: 1.25, justifyContent: "center", flexWrap: "wrap", mt: 2 }}>
                  <Button variant="contained" onClick={handleCopy} endIcon={state.copied ? <CheckOutlined /> : <ContentCopyOutlined />}>
                    {state.copied ? "Copiado!" : "Copiar assinatura"}
                  </Button>
                  <Button variant="outlined" onClick={handleDownload} disabled={gerando} aria-busy={gerando} startIcon={<DownloadOutlined />}>
                    {gerando ? "Gerando imagem…" : "Baixar como imagem (PNG)"}
                  </Button>
                </Box>
              </>
            ) : progress > 0 ? (
              <Box sx={{ textAlign: "center" }}>
                <CircularProgressWithLabel value={progress} />
                <Typography sx={{ mt: 1, color: "#475569" }}>Complete os campos obrigatórios para ver a prévia.</Typography>
              </Box>
            ) : (
              <>
                <Typography variant="overline" component="h2" sx={{ color: "#475569" }}>Exemplo com dados inventados</Typography>
                {/* inert: nada do exemplo recebe foco, clique ou seleção, para ninguém copiar como se fosse seu */}
                <div className="preview preview-light preview-example" {...{ inert: "" }}>
                  <Signature {...initialState} {...EXAMPLE} productType={state.productType} template={state.template} photo="no-photo" />
                </div>
                <Typography sx={{ mt: 2, color: "#475569" }}>
                  Preencha os dados obrigatórios no formulário para gerar sua identidade digital em tempo real. Os botões de copiar e baixar aparecem com os seus dados.
                </Typography>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Trocar de janela não para o tempo: em computador compartilhado, a cópia não espera pela próxima pessoa */}
      <Snackbar open={copia !== null} autoHideDuration={TEMPO_DESFAZER} resumeHideDuration={TEMPO_DESFAZER} disableWindowBlurListener
        onClose={(_, reason) => aoFechar(reason)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert elevation={6} variant="filled" severity="success" sx={{ alignItems: "center" }}
          action={<Button ref={desfazerRef} color="inherit" focusRipple={false} onClick={desfazer}
            sx={{ minHeight: 44, textDecoration: "underline", "&&:focus-visible": { outline: "3px solid #fff", outlineOffset: "-3px" } }}>Desfazer</Button>}>Campos limpos.</Alert>
      </Snackbar>
      <Snackbar open={toast.open} autoHideDuration={5000} onClose={(_, reason) => reason !== "clickaway" && setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert elevation={6} variant="filled" severity={toast.severity} onClose={() => setToast((t) => ({ ...t, open: false }))}>{toast.message}</Alert>
      </Snackbar>
    </Container>
  );
}

export default App;
/* Fim de App.tsx */
