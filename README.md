<h4 align="center"> 
	Digital Identity Suite 🚀
</h4> 

<p align="center">
    <img alt="App no computador, a 1366 px: barra Digital Identity Suite — Gerador Profissional; à esquerda, o formulário com produto Assinatura de E-mail, estilo Clássico e os campos preenchidos com dados de exemplo (Ada Lovelace, Engenheira de Software); à direita, a prévia da assinatura no fundo escuro, o tamanho do HTML copiado e os botões Copiar assinatura e Baixar como imagem (PNG)" src="./.github/tela-atual-1366.jpg" width="640" />
    <img alt="App no celular, a 375 px: fim do formulário com o botão Limpar campos e, abaixo, a prévia da assinatura de Ada Lovelace no fundo escuro, com os botões Copiar assinatura e Baixar como imagem (PNG) um embaixo do outro" src="./.github/tela-atual-375.jpg" width="200" />
</p>

<p align="center"><em>O site publicado em 12/12/2026, com dados de exemplo. Para refazer as capturas: <code>node scripts/capturas.mjs</code>.</em></p>

### 🌐 Em produção

- URL: https://douglasabnovato.github.io/signature-generator/
- Hospedagem: GitHub Pages, publicado pelo GitHub Actions a cada push na `master`
- Conferido em 07/12/2026: o site no ar (HTTP 200) serve `assets/index-tPnQ_5Ou.js`, o mesmo arquivo da branch `gh-pages` publicada pelo deploy do commit `dcd1331` da `master` (PR #120, 19/11/2026, run 44525568709 verde). O 403 de 16/11 (#112) passou com um novo run.
- Passo a passo: [documentacao/DEPLOY.md](documentacao/DEPLOY.md)
- Avaliação e plano: [documentacao/AVALIACAO.md](documentacao/AVALIACAO.md) · [documentacao/PLANO-ESTRATEGICO.md](documentacao/PLANO-ESTRATEGICO.md)

### 💻 Sobre o projeto

♻️ **Digital Identity Suite** é uma evolução profissional do clássico Signature Generator. A aplicação oferece um painel inteligente e responsivo para preenchimento de dados e geração em tempo real de identidades visuais corporativas e pessoais para o mercado digital.

O sistema suporta três grandes vertentes de apresentação profissional:
1. **Assinaturas de E-mail Corporativas:** Tabelas HTML com estilos *inline* para compatibilidade máxima com Gmail, Outlook e Apple Mail.
2. **Crachás Digitais (Digital ID Cards):** Modelos verticais sofisticados de identificação corporativa com dados de ID, departamento e validade.
3. **Cartões de Visita Digitais Mobile:** Formatos voltados para dispositivos móveis com gradientes, avatares em destaque, tags de especialidade e links interativos.
 
#### 🎨 Layout

Uma aplicação web moderna e responsiva desenvolvida em React com TypeScript, integrando Material-UI.

#### 📂 Estrutura de Pastas

```text
SIGNATURE-GENERATOR/
├── .github/workflows/ci.yml   # testes, build, e2e e deploy no Pages
├── documentacao/              # MVP, plano de ação, deploy e análises
├── e2e/                       # Playwright: fluxo, axe e teclado; axe nos 9 modelos; celular (375 px)
├── public/                    # ícones e manifest
├── src/
│   ├── __tests__/             # testes Vitest
│   ├── assets/
│   ├── components/            # Signature.tsx (os 9 modelos) e o progresso
│   ├── types/signature.ts
│   ├── utils/                 # signatureHelpers.ts e metrics.ts
│   ├── App.tsx                # formulário, prévia, cópia e PNG
│   └── main.tsx               # tema do MUI e entrada
├── index.html
├── package.json
├── playwright.config.ts
└── vite.config.ts
```

# Proposta de Funcionalidades e Arquitetura: Digital Identity Suite v5.0

## 🎯 1. Visão Geral da Funcionalidade Core
A aplicação permite que profissionais criem assinaturas de e-mail limpas, crachás digitais de identificação e cartões de visita móveis interativos em tempo real, oferecendo preenchimento guiado e uma galeria exclusiva de 9 variações de design.

---

## 🚀 2. Funcionalidades Principais (Features)

### A. Painel de Dados do Usuário (Formulário Inteligente)
* **Informações Básicas:** Nome completo, cargo/função, empresa/departamento.
* **Contatos:** E-mail principal, telefone/celular, site da empresa.
* **Redes Sociais Dinâmicas:** Links integrados com ícones automáticos em vetor SVG (LinkedIn, GitHub, Instagram, WhatsApp, YouTube e Twitter/X).
* **Avatar e Personalização:** Inclusão de foto de perfil (via link ou base64) com opção de ativar/desativar o modo com foto.
* **Atributos Específicos:** Suporte a ID de crachá, data de expiração, departamento e tags de especialidades profissionais dinâmicas.

### B. O Ecossistema de 9 Templates Visuais
* **Seletor de Produto Master:** Alternância dinâmica em tempo real entre *Assinatura de E-mail*, *Crachá Digital* e *Cartão de Visita Digital*.
* **Galeria de 9 Designs Exclusivos:** 
  * *Assinaturas:* Classic (divisor vertical), Modern (card destaque) e Minimalist (barra lateral).
  * *Crachás:* Tech Cyber, Corporate Clean e Creative Neon.
  * *Cartões Mobile:* Mobile App, Horizontal Banner e Sleek Dark.

### C. Engine de Pré-visualização Avançada (Live Preview)
* **Split-Screen Responsivo:** Atualização instantânea à medida que o usuário interage com os campos.
* **Alternância de Fundo (Dark / Light Preview):** Botões dedicados para testar o contraste e a legibilidade da identidade visual sob diferentes temas de fundo.

### D. Ações Contextuais e Exportação Otimizada
* **Cópia em HTML Formatado:** Injeção limpa na área de transferência para uso imediato em clientes de e-mail.
* **Exportação Direta em Imagem PNG (Alta Qualidade):** Conversão automatizada via processamento gráfico do DOM (`html-to-image`), permitindo baixar o card estilizado para compartilhamento rápido no WhatsApp, redes sociais ou portfólios.

---

## 📐 Requisitos Técnicos e de Arquitetura

### Requisitos Funcionais (RF)
* **RF01:** O sistema deve validar os campos de e-mail e URLs de redes sociais antes de gerar o código final.
* **RF02:** O layout gerado para e-mails deve utilizar tabelas HTML (`<table>`) aninhadas e estilos *inline* para compatibilidade irrestrita com webmails restritos.
* **RF03:** Arquitetura componentizada em React moderno com TypeScript estrito, garantindo segurança de tipos na gestão do estado global da suíte.

### Requisitos Não Funcionais (RNF)
* **RNF01 (Performance):** Renderização da pré-visualização em tempo real sem latência perceptível.
* **RNF02 (Compatibilidade Visual):** Ícones renderizados por meio de vetores SVG inline, blindando a aplicação contra bloqueios de políticas de CORS em exportações gráficas.
* **RNF03 (Stack Moderna):** Integração com Material-UI (v7) e bibliotecas de manipulação de imagem de alta performance.

---

#### Web - v5.1 (revisão de qualidade)
- [x] Voltou a compilar: a foto padrão (`src/assets/steve-jobs.jpg`) não estava no repositório; agora o avatar é gerado com as iniciais
- [x] Links da assinatura saneados (só http/https; `javascript:` era copiado para o e-mail)
- [x] Cópia com a API de área de transferência (HTML + texto) e aviso quando falha
- [x] Material UI 4 → 7, React 17 → 18, CRA 4 → Vite 8; Tailwind (sem uso) removido
- [x] WCAG AA na aplicação (axe-core sem violações); 5 testes automatizados na época
- Detalhes em [documentacao/](documentacao/ANALISE.md)

#### Web - v5.0
- Evolução completa para a **Digital Identity Suite**: Suporte a 3 produtos distintos (Assinatura, Crachá e Cartão Digital), totalizando 9 templates visuais exclusivos, alternador de fundo para preview, ícones em SVG inline e exportação automatizada em formato de imagem PNG.

#### Web - v3.1
- Revisando o design do projeto e identificando pontos de melhorias.
- **Próximo passo:**
  * [x] Hospedar aplicação
  * [ ] Design nas transições
  * [x] Eficiência da assinatura
  * [x] Limpar design

#### Web - v3.0
- Implementar as funcionalidades descritivas no projects board com as issues e fazer a atualização na master das branches com pull requests.

#### Web - v2.0
- Avançado design para uma estilização mais moderna.

#### Web - v1.0
- Um layout simples, preto e branco.

---

### 🛠 Tecnologias
As seguintes ferramentas foram usadas na construção do projeto:
* SPA (Single Page Application)
* HTML5 / CSS3 / JavaScript
* Material UI (v7)
* Vite 8 e Vitest
* TypeScript
* html-to-image
* Node.js
* React
* Git
* Github

#### Pré-requisitos
Antes de começar, você vai precisar ter instalado em sua máquina as seguintes ferramentas: **Git** e **Node.js**. 
Além disto, é bom ter um editor para trabalhar com o código como o **VSCode**.

### 🧭 Rodando a aplicação web

```bash
git clone https://github.com/douglasabnovato/signature-generator
cd signature-generator
npm install
npm run dev       # http://localhost:5173
npm test          # testes com Vitest
npm run build     # gera build/ (a publicação é feita pelo GitHub Actions)
npx playwright install chromium   # uma vez
npm run test:e2e  # Playwright com axe e teclado, sobre o build (rode npm run build antes; Node 22.12 ou mais novo)
npm run deploy    # alternativa manual: publica build/ na branch gh-pages
```

#### 😯 Como contribuir para o projeto

1. Faça um **fork** do projeto.
2. Crie uma nova branch com as suas alterações: `git checkout -b my-feature`
3. Salve as alterações e crie uma mensagem de commit contando o que você fez: `git commit -m "feature: My new feature"`
4. Envie as suas alterações: `git push origin my-feature`
> Caso tenha alguma dúvida confira este [guia de como contribuir no GitHub](https://github.com/firstcontributions/first-contributions)

#### 📝 Licença

Este projeto está sob a licença MIT.

---

Feito com ❤️ por <a href="https://www.linkedin.com/in/douglasabnovato/"><img src="https://img.shields.io/static/v1?label=Dev&message=douglasabnovato&color=7159c1&style=for-the-badge&logo=ghost"/></a>👋🏽

## Estado e próximos passos (ciclo de 18/11/2026, na `master` em 19/11/2026)

No ar em https://douglasabnovato.github.io/signature-generator/ (HTTP 200 em 09/12/2026), com o build da `master` de 19/11/2026 (commit `dcd1331`, `index-tPnQ_5Ou.js`). Nível Vitrine (N2): 10 de 12 critérios atendidos, Finalizado: não. Em 21/12/2026, o critério 9 voltou a Parcial: 1 alerta aberto do Dependabot sem decisão (1 de desenvolvimento; 1 crítico). O site foi conferido em 09/12/2026 e o critério 7 em 07/12/2026; os alertas do Dependabot e o ruleset da `master`, em 09/12/2026; os outros critérios, com a data de cada evidência em [documentacao/MVP.md](documentacao/MVP.md). Falta a conta do GoatCounter, do responsável (#87).

**O que foi feito**

- axe nos 9 modelos, nos dois fundos da prévia: 3 modelos tinham texto abaixo de 4,5:1 e tiveram as cores do texto ajustadas; no Creative Neon, o fim do gradiente ficou mais escuro (#114, ciclo de 18/11/2026).
- Teste no celular (375 px) sem rolagem horizontal (#115) e remoção do build antigo do CRA de `docs/` (#113) (ciclo de 18/11/2026).
- LCP medido de novo no site publicado: mediana 1,58 s no build de 16/11 (18/11/2026) e 1,50 s no build de 19/11, o que está no ar (#116).
- O ciclo de 18/11/2026 (#113 a #116) entrou na `master` pelo PR #120, em 19/11/2026.
- Aviso quando a assinatura passa do limite de 10.000 caracteres do Gmail, com o tamanho do HTML copiado na tela (#102, ciclo de 16/11/2026).
- Teste da falha do download do PNG (#103) e axe e teclado no Playwright; o teste achou o contorno de foco sumido nos botões do MUI, corrigido no tema (ciclo de 16/11/2026).
- PRs #72 e #68 do Dependabot fechados: pacotes do CRA que o projeto não usa mais (#104).
- GoatCounter ligado ao código `douglasabnovato`, só no site publicado, e fluxo principal no Playwright com o job `e2e` no CI (PR #111).
- `master` protegida pelo ruleset `principal-protegida`, com os checks `build-and-test` e `e2e` (PR #109).
- Telefone `tel:`, e-mail `mailto:`, aviso da foto e CI nos PRs para `developer/**` (PR #99).
- Assinatura de e-mail compatível, com teste do HTML (PR #95), e região principal para leitores de tela (PR #97).

**O que queremos fazer**

- Do responsável: criar a conta do GoatCounter (#87), validar a assinatura no Gmail e no Outlook (#96) e confirmar a meta (#100).
- Do código: salvar os dados no navegador (#105); as capturas atuais no desktop e no celular, no topo, estão na `developer/sprint-2026-12-12` (#122).

**Imagens em `.github/`**

- `tela-atual-1366.jpg` e `tela-atual-375.jpg`: as capturas do topo, geradas por `scripts/capturas.mjs` no site publicado (#122).
- `signature-generator-app-v3.0.jpg`, `signature-generator-app-v3.1-desktop.jpg`, `tela-1.jpg` a `tela-4.jpg`, `versao-v5-dark.png` e `versao-v5-vivo.png`: versões anteriores do app, guardadas como histórico; o README não as mostra mais.

**Onde está a documentação**

- [documentacao/MVP.md](documentacao/MVP.md): critérios, evidências e medições.
- [documentacao/PLANO-DE-ACAO.md](documentacao/PLANO-DE-ACAO.md): seção "Ciclo de 16/11/2026", com pesquisa, produto e engenharia.
- [documentacao/DEPLOY.md](documentacao/DEPLOY.md): publicação no GitHub Pages (pela branch `gh-pages`) e o histórico do 403 de 16/11/2026.
