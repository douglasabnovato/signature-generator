<h4 align="center"> 
	Digital Identity Suite 🚀
</h4> 

<p align="center">
    <img alt="App no computador, a 1366 px: barra Digital Identity Suite — Gerador Profissional; à esquerda, o formulário com produto Assinatura de E-mail, estilo Clássico e os campos preenchidos com dados de exemplo (Ada Lovelace, Engenheira de Software); à direita, a prévia da assinatura no fundo escuro, o tamanho do HTML copiado e os botões Copiar assinatura e Baixar como imagem (PNG)" src="./.github/tela-atual-1366.jpg" width="640" />
    <img alt="App no celular, a 375 px: fim do formulário com a caixa Lembrar neste navegador desmarcada e o botão Limpar campos e, abaixo, a prévia da assinatura de Ada Lovelace no fundo escuro, com os botões Copiar assinatura e Baixar como imagem (PNG) um embaixo do outro" src="./.github/tela-atual-375.jpg" width="200" />
</p>

<p align="center"><em>Capturas de 01/01/2027, da versão deste README rodando no computador, com dados de exemplo. Para refazer as capturas: <code>node scripts/capturas.mjs</code>.</em></p>

### 🌐 Em produção

- URL: https://douglasabnovato.github.io/signature-generator/
- Hospedagem: GitHub Pages, publicado pelo GitHub Actions a cada push na `master`
- Passo a passo: [documentacao/DEPLOY.md](documentacao/DEPLOY.md)
- Avaliação e plano: [documentacao/AVALIACAO.md](documentacao/AVALIACAO.md) · [documentacao/PLANO-ESTRATEGICO.md](documentacao/PLANO-ESTRATEGICO.md)

### Estado

Critérios, testes e medições: [documentacao/MVP.md](documentacao/MVP.md). O que falta: [issues abertas](https://github.com/douglasabnovato/signature-generator/issues). Ciclos anteriores: [documentacao/HISTORICO.md](documentacao/HISTORICO.md).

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
│   ├── utils/                 # signatureHelpers.ts, formularioSalvo.ts e metrics.ts
│   ├── App.tsx                # formulário, prévia, cópia e PNG
│   └── main.tsx               # tema do MUI e entrada
├── index.html
├── package.json
├── playwright.config.ts
└── vite.config.ts
```

### 🎯 O que resolve

Montar uma assinatura de e-mail, um crachá ou um cartão digital sem saber HTML nem design: a pessoa preenche o formulário, vê o resultado na hora e copia ou baixa.

### 🚀 O que o app faz

- **3 produtos, 9 modelos:** assinatura de e-mail (Clássico, Moderno, Minimalista), crachá (Tech Cyber, Corporate Clean, Creative Neon) e cartão digital (Mobile App, Banner Horizontal, Sleek Dark).
- **Campos:** nome, cargo, site e telefone são obrigatórios. E-mail, foto, número do WhatsApp e links de LinkedIn, GitHub, Instagram e YouTube são opcionais. O número do WhatsApp sem o DDI, sem o DDD ou incompleto mostra um aviso ao sair do campo. O crachá tem ainda código, validade e departamento; o que ficar vazio não aparece nele.
- **Prévia ao vivo**, com fundo escuro ou claro. Antes de preencher, aparece um exemplo que não pode ser copiado.
- **Copiar:** leva o HTML e o texto para a área de transferência, e avisa se a assinatura passa de 10.000 caracteres, o limite do Gmail.
- **Baixar:** gera um PNG com o dobro da resolução.
- **Links seguros:** só entram endereços `http` ou `https` com domínio completo. Os outros ficam fora da assinatura.
- **Dados guardados no navegador:** o formulário volta preenchido ao recarregar e fica só na aba aberta (`sessionStorage`); reabrir a aba fechada pode trazê-lo de volta. Com "Lembrar neste navegador" marcada, fica no `localStorage` até a pessoa desmarcar ou usar "Limpar campos", sem prazo; depois de limpar, "Desfazer" fica na tela por 8 segundos ([#155](https://github.com/douglasabnovato/signature-generator/issues/155)); outros projetos publicados no mesmo endereço `github.io` também conseguem ler o `localStorage` ([#105](https://github.com/douglasabnovato/signature-generator/issues/105), [#156](https://github.com/douglasabnovato/signature-generator/issues/156)).

O que ainda não há: as especialidades do cartão Mobile App são fixas no código, sem campo na tela.

### 📐 Arquitetura em resumo

Tudo roda no navegador, sem servidor nem banco.

```text
main.tsx ── App.tsx (formulário, prévia, copiar e PNG)
               ├── components/Signature.tsx ── os 9 modelos, com estilo inline
               ├── utils/signatureHelpers.ts ── progresso, links seguros, avatar por iniciais
               ├── utils/formularioSalvo.ts ── guarda e lê o formulário no navegador
               └── utils/metrics.ts ── eventos de uso
```

O estilo é inline e as assinaturas usam `<table>` porque clientes de e-mail ignoram CSS externo. Decisões: [documentacao/ARQUITETURA.md](documentacao/ARQUITETURA.md).

---

### 🕓 Versões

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
npm ci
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
