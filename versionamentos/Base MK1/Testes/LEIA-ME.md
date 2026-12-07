# Testes da sincronização

Artefatos gerados durante os testes manuais da tela **Sincronizar**
(rodados no navegador e salvos aqui).

## Teste 1 (2026-12-06) — ⚠️ INVÁLIDO

Rodou sem erro, mas o resultado **não serve**: casou **0 itens**
entre AniList e Kitsu (idênticas 0, diffs 0, tudo "só em 1 site").

Causa:3 bugs de mapeamento corrigidos em 2026-12-07:

1. `providers/kitsu.js` gravava o id da **entrada da biblioteca** em
   vez do id da **mídia**
2. Bundle com id errado (`anime-list-reduced.json` → 404)
3. Mapeamento inverso Kitsu→MAL consultava o campo errado

Detalhes: `site/docs/SINCRONIZACAO.md` seção 6.
Validação do fix: `node site/scripts/test-sync.mjs` (anime e mangá).

**Refazer o Teste 1** com o código atual e substituir os arquivos
desta pasta.

## Teste 2

Pasta criada em 06/12, ainda sem artefatos.
