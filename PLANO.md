# PLANO DO PROJETO

> Atualizado em: 2026-12-08
> Regras: ver `REGRAS.md` · Estado atual: ver `ESTADO.md`

---

## 🟢 Beta MK0 — Tradução + Site (CONGELADO 2026-12-06, tag `mk0-beta`)

- [x] Fork do AL-chan criado (base v2.1.3)
- [x] README traduzido para PT-BR
- [x] `preparação.txt` — guia de instalação do ambiente
- [x] `REGRAS.md` / `ESTADO.md` / `PLANO.md` criados (PT-BR + EN)
- [x] Projeto movido para `versionamentos\Beta MK0\`
- [x] Tradução PT-BR do app — `values-pt/strings.xml` completo
      (539/539 strings, 7 plurals, 8 lotes concluídos)
- [x] Scaffold do site Vite+React em `versionamentos\Beta MK0\site\`
      (`npm run build` OK)
- [x] Tela Home — trending/sazonal (API pública AniList)
- [x] Tela Busca
- [x] Tela Detalhe (anime/manga)
- [x] Tema claro/escuro
- [x] i18n do site — todas as chaves usadas presentes no
      `i18n/pt-BR.json` (verificado automaticamente)
- [x] Revisão geral da tradução pelo usuário — adiada (validação
      automática OK; correções podem ser feitas em consulta à tag)
- [x] **Congelar Beta MK0**: `ESTADO.md`/`PLANO.md` atualizados → tag
      `mk0-beta` → copiado para `versionamentos\Base MK1\` (sem
      `apikey.properties`/`local.properties` — ainda não existem)

---

## 🔵 Base MK1 — Sincronização de listas + Ambiente Android (ativa)

### 🟡 Sincronização AniList/MAL/Kitsu (em andamento)

> Doc de arquitetura: `versionamentos\Base MK1\site\docs\SINCRONIZACAO.md`
> Escopo: animes + mangás · só listas públicas (username) · sem backend
> Código: `versionamentos\Base MK1\site\src\sync\`

- [x] **Etapa 0** — Docs: PLANO/ESTADO + arquitetura da sync (PT+EN)
- [x] **Etapa 1** — Export da lista do AniList (GraphQL público,
      `MediaListCollection`) → esquema comum
- [x] **Etapa 2** — Export da lista do MAL (REST + `X-MAL-CLIENT-ID`,
      listas públicas)
- [x] **Etapa 3** — Export da lista do Kitsu (JSON:API público,
      `library-entries`)
- [x] **Etapa 4** — Motor de comparação + mapeamento de IDs
      (`idMal` → Kitsu `/mappings` reverso → bundle `anime-list-mini`)
- [x] **Etapa 5** — Geração de arquivos XML formato MAL
      (`animelink-anime.xml` / `animelink-manga.xml`) para importar em
      MAL, AniList e Kitsu + `diff.csv`
- [x] **Etapa 6** — Relatório de itens não igualáveis com motivo
      (`NO_MAPPING`, `NOT_ON_TARGET`, `STATUS_UNREPRESENTABLE`, …)
- [x] Tela Sync na UI + i18n PT-BR + `npm run build` OK
- [x] Teste B do usuário — AniList + Kitsu (rodou, mas o resultado
      ficou inválido: 0 itens casando — ver fix do mapeamento abaixo)
- [x] Fix CORS do MAL — proxy Vite `/mal-api` + erro nomeando o site
      (commit `d504d7e9`; doc: `SINCRONIZACAO.md` seção 10)
- [x] Fix do mapeamento de IDs — 3 bugs: provider Kitsu gravava o id da
      entrada da biblioteca, bundle 404 e mapeamento inverso Kitsu→MAL
      errado + smoke test `site/scripts/test-sync.mjs` (anime e mangá
      OK, cobertura ≥ 93%)
- [x] Teste 2 do usuário (07/12) — **válido** (AniList + Kitsu):
      idênticas 129/144, diffs batendo — artefatos em `Testes/Teste 2\`
      (refaz o que o Teste 1 não conseguiu)
- [x] MAL operacional — `site/.env` criado com `VITE_MAL_CLIENT_ID`,
      `mal.js` roda em Node (URL direta + fallback de env) e o teste
      automatizado ganhou fase MAL: `node scripts/test-sync.mjs
      DenkaAkumaPedro DenkaAkumaPedro DenkaAkumaPedro` — todos os
      checks OK (anime MAL→AniList 99,4% · mangá 99,5%)
- [x] Fix mangá MAL→AniList (0% → 99,5%) — ordem do `resolveIds`
      reordenada + `test-sync.mjs` lê o `.env` sozinho
- [x] Tutorial do client_id no site — colapsável "Como pegar o
      client_id do MAL?" na tela Sync + aviso quando o build não tem
      `VITE_MAL_CLIENT_ID`
- [x] Planilha de conferência — CSV (BOM + `;`, resumo no topo + 1
      linha por título com os 3 sites lado a lado) e XLSX (abas
      Resumo/Anime/Mangá/Não igualáveis) + teste
      `scripts/test-spreadsheet.mjs`
- [x] Fix do `diff.csv` (colunas de valor vazias nas divergências) +
      erro visível em todos os downloads
- [x] **Teste no navegador com os 3 sites** (07/12, usuário) —
      artefatos em `Testes/Teste 3\` (AniList 2166 · MAL 1202 ·
      Kitsu 1413)
- [x] **Planilha reformulada** (08/12) — layout com colunas em
      branco entre grupos (Título, IDs, Status/Progresso/Nota por
      site), sem Tipo/Categoria; abas por categoria com regra
      "Diferença vence" + uma aba por motivo; estilos (divisor azul
      `4472C4`, cabeçalho `D9E1F2`, largura do título); CSV espelho
      do XLSX; métrica **"Em 2 sites"** no resumo da tela e dos
      arquivos; `xlsx-js-style` (npm, import dinâmico) no lugar do
      SheetJS do CDN; `test-spreadsheet.mjs` reescrito (31 checks OK)
- [x] **Retry + aviso de erro** (08/12) — `httpRetry.js` (3 tentativas
      com backoff para 5xx/408/429/falha de rede) nos 3 providers +
      "Tente novamente em instantes." (`syncTryAgain`) ao final de
      qualquer erro da sync
- [x] **Resumo em colunas** (08/12) — "Em 2 sites" e "Só em 1 site"
      viram 2 linhas (cabeçalho + contagens) nas colunas B–D, sempre 3
      colunas com `?? 0`
- [x] **Abas do XLSX recolhíveis** (08/12) — `outlineLevel=1` nas
      linhas de cada seção + resumo acima (`summaryBelow=0`) em todas
      as abas de seção
- [x] **XML do MAL no formato oficial** (08/12) — `my_status` por
      palavra (não número), datas `0000-00-00`, tags
      `manga_mangadb_id`/`manga_title`, `<myinfo>` oficial, tags que
      faltavam (`my_id`, `my_comments`, `my_times_watched`,
      `my_rewatching`…), `series_type`/`series_episodes` preenchidos
      quando conhecidos (providers agora buscam `format`/totais);
      causa provável do import "Total Entries Added: 0" + novo
      `scripts/test-malxml.mjs` (30 checks OK)
- [ ] **Teste 5 do usuário** (3 sites) — conferir a planilha nova no
      Excel (Resumo em colunas + abas recolhíveis) e importar o XML no
      MAL com a opção **MyAnimeList Import** validando "Total Entries
      Added" > 0 (ver passo a passo no `ESTADO.md`)

### ⚪ Ambiente Android (adiado)

- Instalar JDK 17 + Android Studio/SDK 35
      (guia: `versionamentos\Beta MK0\preparação.txt`)
- Criar `local.properties` (caminho do Android SDK)
- Criar `apikey.properties` (`YOUTUBE_API_KEY`, `SPOTIFY_API_KEY` —
      placeholders servem para debug)
- Primeiro `gradlew.bat assembleDebug` (com `values-pt/` já pronto)
- Testes no dispositivo/emulador + correções de bugs
- **Congelar Base MK1**: tag `mk1-base` → copiar para
      `versionamentos\Modelo MK2\`

---

## ⚪ Modelo MK2 — Expansão

- [ ] Sincronização automática (escrita nas APIs, sem arquivo manual)
- [ ] Listas privadas via OAuth
- [ ] Novos sites (Anime-Planet, Shikimori…)
- [ ] (itens a definir)

---

## ⚪ Etapas futuras — MK3+

- [ ] A definir quando as anteriores estiverem congeladas

---

## Notas

- Cada etapa mora em `versionamentos\<nome da MK>\` — ver seção 8 do
  `REGRAS.md`
- Ao congelar: atualizar `ESTADO.md` + `PLANO.md`, tag git, copiar para a
  próxima MK (incluindo `apikey.properties` e `local.properties`)
- Backlog do projeto original (não do fork):
  `versionamentos\Beta MK0\docs\plan.html`
