# Histórico do README

Trechos que saíram do README em 25/12/2026, sem mudança no texto. O estado atual está no README e no MVP.md.

- Conferido em 07/12/2026: o site no ar (HTTP 200) serve `assets/index-tPnQ_5Ou.js`, o mesmo arquivo da branch `gh-pages` publicada pelo deploy do commit `dcd1331` da `master` (PR #120, 19/11/2026, run 44525568709 verde). O 403 de 16/11 (#112) passou com um novo run.

## Estado e próximos passos (ciclo de 18/11/2026, na `master` em 19/11/2026)

No ar em https://douglasabnovato.github.io/signature-generator/ (HTTP 200 em 09/12/2026), com o build da `master` de 19/11/2026 (commit `dcd1331`, `index-tPnQ_5Ou.js`). Nível Vitrine (N2): 10 de 12 critérios atendidos, Finalizado: não. O critério 9 está Parcial desde 21/12/2026: o alerta aberto foi corrigido na `master`, e falta a decisão do responsável sobre o `parse5` (nº 215), só dos testes. O site foi conferido em 09/12/2026 e o critério 7 em 07/12/2026; os alertas do Dependabot, em 26/12/2026; o ruleset da `master`, em 09/12/2026; os outros critérios, com a data de cada evidência em [documentacao/MVP.md](MVP.md). A conta do GoatCounter responde desde 25/12; falta conferir visitas no painel, com o responsável (#87).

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

- Do responsável: conferir as visitas no painel do GoatCounter (#87), validar a assinatura no Gmail e no Outlook (#96) e confirmar a meta (#100).
- Do código: salvar os dados no navegador (#105); as capturas atuais no desktop e no celular, no topo, estão na `developer/sprint-2026-12-12` (#122).

**Imagens em `.github/`**

- `tela-atual-1366.jpg` e `tela-atual-375.jpg`: as capturas do topo, geradas por `scripts/capturas.mjs` no site publicado (#122).
- `signature-generator-app-v3.0.jpg`, `signature-generator-app-v3.1-desktop.jpg`, `tela-1.jpg` a `tela-4.jpg`, `versao-v5-dark.png` e `versao-v5-vivo.png`: versões anteriores do app, guardadas como histórico; o README não as mostra mais.

**Onde está a documentação**

- [documentacao/MVP.md](MVP.md): critérios, evidências e medições.
- [documentacao/PLANO-DE-ACAO.md](PLANO-DE-ACAO.md): seção "Ciclo de 16/11/2026", com pesquisa, produto e engenharia.
- [documentacao/DEPLOY.md](DEPLOY.md): publicação no GitHub Pages (pela branch `gh-pages`) e o histórico do 403 de 16/11/2026.
