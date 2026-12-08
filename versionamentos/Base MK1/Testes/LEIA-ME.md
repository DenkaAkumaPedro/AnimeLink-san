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

## Teste 2 (2026-12-07) — ✅ VÁLIDO (AniList + Kitsu)

Rodou com o código pós-fix. Resultado (`Teste 2/Resultado teste 2.md`):

- AniList 2166 × Kitsu 1413
- Anime: idênticas 129 · status diff 40 · progresso 79 · nota 732 ·
  só em 1 site: AniList 720 / Kitsu 269 · sem mapeamento 0
- Mangá: idênticas 144 · status diff 15 · progresso 25 · nota 87 ·
  sem mapeamento 2

Pendências anotadas na época (`Teste 2/Notas do teste.md`):

1. **diff.csv não baixava** ao clicar — tratado em 07/12: falhas de
   download agora mostram erro na tela (antes falhavam em silêncio) e
   as colunas de valor das linhas de divergência foram corrigidas
   (`diffCsv.js` desmembrava `item.values` errado)
2. Coluna MAL vazia ("—") — esperado: o teste era AniList + Kitsu;
   o MAL passou a ser testável em 07/12 (`.env` com
   `VITE_MAL_CLIENT_ID` + provider rodando em Node)

**Próximo teste:** os 3 sites juntos no navegador (AniList, MAL,
Kitsu) + baixar planilha `.csv`/`.xlsx` e conferir.
