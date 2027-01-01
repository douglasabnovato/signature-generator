# MVP — Digital Identity Suite

> Criado em 31/10/2026, com os critérios usados no `movies`. Revisto em 16/11/2026, contra a coluna de evidência da régua do repositório `engenharia`, e em 18/11/2026 (critérios 3, 5, 7, 8, 10, 11 e 12). Em 07/12/2026, critério 7 e rodada 8 com o build da `master` de 19/11/2026 (PR #120, commit `dcd1331`).

**Resumo:** 11 de 12 aplicáveis atendidos

**Finalizado:** sim, com esta versão na `master`. O critério 9 ficou Parcial de 21/12/2026 até ela: o `vite` (nº 214) foi corrigido em 26/12/2026, e o `jsdom` 31 tira o `parse5` com falha dos testes. O critério 5 segue Parcial e depende do responsável (#87).

**Nível:** Vitrine (N2), 12 critérios. São dois parciais. O 9 espera a decisão sobre o alerta do `vite`. O 5 é do responsável: a conta responde desde 25/12; falta conferir visitas no painel do GoatCounter, com issue `depende-do-responsavel` (#87).

## Problema e hipótese

**Problema e público:** Profissionais geram uma assinatura de e-mail, um crachá ou um cartão digital sem saber HTML ou design.

**Hipótese:** Acreditamos que a prévia ao vivo faz quem preenche os campos obrigatórios levar o resultado. Meta: pelo menos 50% de quem preenche os campos obrigatórios copia ou baixa. Saberemos quando o GoatCounter mostrar, em uma semana, os eventos `assinatura-copiada` e `assinatura-baixada` contra as visitas (#87). A meta foi decidida pelo coordenador em 10/11/2026 (decisão D1) e o responsável pode trocá-la (#100).

## 1. Critérios

| # | Critério | Como verificar | Situação em 18/11/2026 |
|---|---|---|---|
| 1 | Problema e público claros | Dá para explicar em uma frase | Atende: frase acima e no README |
| 2 | Hipótese a validar | Aposta escrita, com meta | Atende: "Acreditamos que… saberemos quando…" acima, com a meta de 50% (decisão D1, revisável pelo responsável em #100) |
| 3 | Fluxo principal completo | Teste de ponta a ponta no navegador (Playwright) no CI | Atende: `npm run build && npm run test:e2e`, 16/11/2026: 6 testes, 0 falhas. Preenche os campos, confere a prévia, copia (HTML lido da área de transferência) e baixa o PNG; job `e2e` do CI, run [43826990972](https://github.com/douglasabnovato/signature-generator/actions/runs/43826990972), 16/11/2026: 6 passed. Em 18/11/2026, `npm run test:e2e` local: 10 testes, 0 falhas (os 6 anteriores, mais 3 testes com 3 modelos cada e 1 de celular em 375 px). Colar num e-mail real segue como validação de produto (#96) |
| 4 | Escopo enxuto | O que não entra está registrado | Atende: seção "Fora do MVP" |
| 5 | Medição de uso | Painel da ferramenta com visitas | Parcial: o código conta `assinatura-copiada` e `assinatura-baixada` só no site publicado (teste Playwright com o domínio roteado), e o site no ar já tem o script (build da `master` de 16/11), a conta responde desde 25/12; falta conferir visitas no painel do GoatCounter (#87, do responsável) |
| 6 | Falhas tratadas | Testes de falha, vazio e espera | Atende: `npm test`, 16/11/2026: 38 testes Vitest, 0 falhas. Falha: a cópia negada ("Não foi possível copiar") e o `toPng` que falha (mensagem, sem contar o evento). Vazio: a instrução da tela sem dados e o progresso parcial (25%). Espera: enquanto o PNG é gerado, o botão mostra "Gerando imagem…", fica desabilitado e não aceita outro clique. O app não chama rede; a cópia é imediata |
| 7 | Desempenho aceitável | Lighthouse móvel no site publicado, 3 execuções, mediana | Atende: Lighthouse 12.8.2 móvel em `https://douglasabnovato.github.io/signature-generator/`, 19/11/2026, com o build da `master` de 19/11 (`index-tPnQ_5Ou.js`, o da `gh-pages` publicada pelo deploy do commit `dcd1331`): LCP 1,58 / 1,50 / 1,50 s, mediana 1,50 s; TBT 129 / 79 / 170 ms, mediana 129 ms; elemento do LCP `header h1` (título da barra). Uma 4ª execução deu 1,58 s. Nenhuma foi descartada (FCP observado de 392 a 837 ms). Antes: 1,58 s no build de 16/11, em 18/11/2026 (#116) |
| 8 | Acessibilidade básica | axe e teclado (Tab, Esc, foco visível) | Atende: `npm run test:e2e`, 16/11/2026. O axe (`@axe-core/playwright`, WCAG 2.x A e AA) roda sem violações em 1366 px, na tela vazia, na prévia com dados reais (fundo escuro e claro da prévia) e com os avisos da foto e do Gmail. O teste só com teclado chega aos campos com `Tab`, confere a borda de foco de 2 px e o contorno de 3 px nos 4 botões da prévia (Escuro, Claro, Copiar e Baixar), fecha a lista de produtos e o aviso com `Esc` (o aviso precisa sumir em até 1 s; sozinho, ele leva 5 s). Em 18/11/2026, `e2e/modelos.pw.ts` roda o axe nos 9 modelos, com dados reais, nos fundos escuro e claro, e mede o texto sobre gradiente contra cada cor do gradiente (o axe deixa esse caso como `incomplete`); achou 3 modelos abaixo de 4,5:1 (Moderno 2,65:1, Banner Horizontal 3,91:1, Creative Neon 3,33:1), corrigidos nas cores (#114). `e2e/celular.pw.ts`: 375 × 812 px sem rolagem horizontal (#115). O app não tem tema escuro próprio: o botão "Escuro" muda só o fundo da prévia |
| 9 | Segurança e conformidade | `npm audit --omit=dev` e alertas do Dependabot | Atende com esta versão: o `jsdom` 31.0.1 traz o `parse5` 8.1.1 (nº 215, alto), que só entra nos testes. O alerta tinha sido dispensado automaticamente pelo GitHub, sem decisão registrada. `npm audit --package-lock-only`, 26/12/2026: 0 em tudo, com as dependências de desenvolvimento. `gh api "repos/douglasabnovato/signature-generator/dependabot/alerts?state=open&per_page=100"`, 26/12/2026: 0 abertos; o `vite` (nº 214, crítico, de desenvolvimento) foi corrigido na `master` em 26/12/2026. `npm audit --omit=dev --package-lock-only`, 26/12/2026: 0 vulnerabilidades. Busca por formatos de chave, token e senha na árvore e no histórico, 26/12/2026: nenhum segredo; nenhum `.env` versionado. No CI, o padrão das permissões é só leitura; só o `deploy` recebe escrita. Nenhum dado da assinatura sai do navegador; links validados (só http e https) |
| 10 | Entrega confiável | CI nos PRs e principal protegida | Atende: `gh api repos/douglasabnovato/signature-generator/rulesets/26932559`, 16/11/2026: ruleset `principal-protegida` ativo, com PR obrigatório, bloqueio de force push e de exclusão e os checks `build-and-test` e `e2e`. `gh api repos/douglasabnovato/signature-generator/rules/branches/master`, 18/11/2026 e 09/12/2026 (ruleset 26932559 ativo, com os checks `build-and-test` e `e2e`): `deletion`, `non_fast_forward`, `pull_request` e `required_status_checks`. O CI roda nos PRs para `master` e `developer/**`. O deploy voltou: run 43888664058 do commit `cfa17b5`, 16/11/2026, verde |
| 11 | Testes dos fluxos críticos | Testes no CI, sem `# skipped` | Atende: run [43826990972](https://github.com/douglasabnovato/signature-generator/actions/runs/43826990972), 16/11/2026: job `build-and-test` com 38 testes Vitest passando e job `e2e` com 6 testes Playwright passando, sem `skipped` no log. PR #119, run [44422772338](https://github.com/douglasabnovato/signature-generator/actions/runs/44422772338) (commit `18d59a7`), 18/11/2026: 38 testes Vitest e 10 testes Playwright passando (com os 9 modelos e o celular), sem `skipped`. Na `developer/sprint-2026-12-10` (`d2e788e`), [run 47834400781](https://github.com/douglasabnovato/signature-generator/actions/runs/47834400781), 07/12/2026, 10h47 de Brasília: 38 Vitest e 10 Playwright passando, Node 22, sem `skipped` |
| 12 | Documentação honesta | README com comandos conferidos | Atende: comandos do README conferidos contra o `package.json` em 16/11/2026 (`dev`, `test`, `test:e2e`, `build`, `deploy`); em 18/11/2026, o README deixou de dizer que o site está atrás da `master` (o site serve o build dela) e não cita mais a pasta `docs/`, removida (#113) |

**Evidência do CI:** PR #117, run [43826990972](https://github.com/douglasabnovato/signature-generator/actions/runs/43826990972) (commit `cca8e49`), 16/11/2026: `build-and-test` e `e2e` verdes. O run anterior, 43825928317, falhou no axe por uma cor lida no meio da transição de um botão; o teste passou a desligar as transições antes do axe.

## Histórico

- 26/12/2026: o `vite` (nº 214, crítico, de desenvolvimento) foi corrigido na `master`. O `jsdom` 31.0.1 resolve o `parse5` (nº 215). Critério 9: Parcial → Atende com esta versão. Resumo: 10 → 11 de 12; Finalizado: não → sim.
- 25/12/2026 (na `master` desde 26/12/2026): `vite` 8.3.7, `ws` 8.23.4 e `semver` 6.3.2 no lock, cartão de compartilhamento de 1200 x 630 e README com os ciclos antigos em `HISTORICO.md`. No `npm audit --package-lock-only` resta o `parse5` 7 (só nos testes, exige versão maior; 0 em `--omit=dev`). Lighthouse do site no ar, celular, mediana de 3: 99, 100, 100 e 100; LCP 1,5 s; JavaScript 129 KB, acima da meta de 100 KB.
- 21/12/2026: 1 alerta aberto do Dependabot sem decisão (1 de desenvolvimento; 1 crítico). Critério 9: Atende → Parcial. Resumo: 11 → 10 de 12; Finalizado: sim → não.
- 09/12/2026: auditoria contra o código e o GitHub, sem mudar a contagem (11 de 12) nem o Finalizado. Critérios 9 e 10 conferidos de novo (0 alertas; ruleset igual); critério 11 com o [run 47834400781](https://github.com/douglasabnovato/signature-generator/actions/runs/47834400781) da sprint; o site segue com o `index-tPnQ_5Ou.js`. A #122 entrou nas tarefas.
- 16/11/2026 (PR #117): 11 de 12. O critério 7 foi medido no build de 06/11, porque o deploy falhou com 403 (#112); medido de novo em 18/11/2026 no build da `master`.
- 10/11/2026 (PR #111): 11 de 12. O critério 8 estava "Atende" com Lighthouse 100 e teclado manual, sem axe no teste de navegador; foi conferido de novo e passou a ter o teste em 16/11/2026.
- 06/11/2026 (PR #99), critério 10 revisto em 10/11/2026: 9 de 12. Parciais: 2 (meta só proposta), 3 (colar em e-mail real) e 5 (falta a conta).

## 2. Tarefas

| # | Tarefa | Situação |
|---|---|---|
| 1 | Corrigir a prévia cortada em telas estreitas (#51) | Feito |
| 2 | Testar a assinatura em e-mail real (#96) | Com o responsável |
| 3 | Medir cópias e downloads (#87) | Com o responsável |
| 4 | Telefone e e-mail clicáveis e aviso da foto (PR #99) | Feito |
| 5 | Confirmar a meta (#100) | Com o responsável |
| 6 | Deploy de volta no Pages (#112) | Feito: run 43888664058, 16/11/2026 |
| 7 | Aviso do limite do Gmail (#102) e teste da falha do PNG (#103) | Feito, na `master` (PR #118) |
| 8 | axe nos 9 modelos (#114), celular em 375 px (#115), build antigo do CRA (#113) e LCP de novo (#116) | Feito, na `master` (PR #120, 19/11/2026) |
| 9 | Salvar os dados do formulário no navegador (#105) | Feito em 01/01/2027: fica só na aba aberta ou, com a caixa "Lembrar neste navegador", no `localStorage` (#156); "Limpar campos" apaga |
| 10 | Capturas atuais do app no desktop e no celular no README (#122) | Próximo passo |

## 3. Fora do MVP

Contas de usuário, modelos salvos na nuvem, editor visual, upload de foto e tema escuro do app. A lista é uma proposta e pode mudar com a decisão do responsável.

## Medições de 19/11/2026

Site publicado com o build da `master` de 19/11 (`index-tPnQ_5Ou.js`, o mesmo arquivo da branch `gh-pages` do deploy `4efe2cf`, "deploy: dcd1331…", do run 44525568709). Mesmo comando de 16/11, 4 vezes seguidas, todas válidas (FCP observado de 392 a 837 ms): LCP 1,58 / 1,50 / 1,50 / 1,58 s (mediana das 3 primeiras: 1,50 s), TBT 129 / 79 / 170 / 92 ms. Elemento do LCP: `header h1`. Registro original no comentário de 19/11/2026 da #116; conferido em 07/12/2026 e de novo em 09/12/2026 (HTTP 200) que o site ainda serve o mesmo `index-tPnQ_5Ou.js`.

## Medições de 18/11/2026

Site publicado com o build da `master` de 16/11 (`index-CBoBlsDB.js`; md5 `a74d891d…` igual ao de um `npm run build` local do commit `cfa17b5`). Mesmo comando de 16/11, 4 vezes seguidas. Todas válidas: LCP 1,65 / 1,50 / 1,58 / 1,50 s (mediana das 3 primeiras: 1,58 s), TBT 79 / 52 / 193 / 139 ms, FCP observado 690 / 388 / 955 / 466 ms, desempenho 99 / 100 / 96 / 98, acessibilidade 100. Elemento do LCP: `header h1`. JS transferido: 132 KB (com compressão).

## Medições de 16/11/2026

Site publicado (build de 06/11, `index-CUVXHT6R.js`). Comando: `npx lighthouse@12.8.2 https://douglasabnovato.github.io/signature-generator/ --only-categories=performance,accessibility --output=json --chrome-flags="--headless --no-sandbox"`, 4 vezes seguidas, perfil móvel simulado (padrão). Regra de descarte, a do `aprendizados.md` do portfólio: FCP observado acima de ~2 s ou TBT acima de ~5 s. Execuções válidas: LCP 1,72 / 1,66 / 1,50 s (mediana 1,66 s), TBT 347 / 399 / 465 ms, desempenho 91 / 90 / 88, acessibilidade 100. Descartada: a primeira execução (LCP 1,81 s, FCP observado 2,8 s, cache frio).

## Medições de 02/11/2026

Mediana do LCP de 1,71 s (1,71, 1,71 e 1,50 s), desempenho 89, acessibilidade 100. Lighthouse 12.8.2 local, perfil móvel simulado, sem aparelho real.

## Medições de 06/11/2026

Site publicado depois do PR #106 (bundle `index-CUVXHT6R.js`, com o contato clicável). Mediana do LCP de 1,66 s (1,66, 1,73 e 1,66 s), desempenho 80, 83 e 85, acessibilidade 100 nas 3 execuções. Lighthouse 12.8.2 local, perfil móvel simulado, sem aparelho real. Duas execuções anteriores pararam com `NO_FCP` (Chrome sem pintar a página no computador sobrecarregado) e foram descartadas.
