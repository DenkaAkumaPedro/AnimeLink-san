# ESTADO DO PROJETO

> Atualizado em: 2026-12-08
> MK ativa: **Base MK1** (sincronização de listas + ambiente Android)
> Beta MK0: **CONGELADA** (tag `mk0-beta`, somente leitura)

---

## O que é este projeto

Fork do [AL-chan](https://github.com/zend10/AL-chan) (cliente Android
não-oficial do AniList), criado para testar e desenvolver novas
funcionalidades:

1. **Tradução PT-BR** — suporte a língua portuguesa no aplicativo
2. **Sincronização MAL/Kitsu** — integrar com MyAnimeList e Kitsu para
   sincronizar listas

- Repo do fork: `github.com/DenkaAkumaPedro/AnimeLink-san`
- Upstream: `github.com/zend10/AL-chan` (base: v2.1.3, commit
  `3724c006`, 2026-03-31)

---

## O que já foi feito

| Quando | O que |
|---|---|
| 2026-08-16 | README traduzido para PT-BR + seção "Sobre este Fork" |
| 2026-08-16 | `preparação.txt` — guia de instalação do ambiente |
| 2026-12-02 | `REGRAS.md` reescrito para este projeto (+ `REGRAS.EN.md`) |
| 2026-12-02 | `ESTADO.md` / `PLANO.md` criados (+ versões EN) |
| 2026-12-02 | Projeto movido para `versionamentos\Beta MK0\` |
| 2026-12-02 | `readmeOriginal.md` renomeado para `README.EN.md` |
| 2026-12-06 | Plano reorientado — Beta MK0 passa a ser Tradução + Site |
| 2026-12-06 | Tradução PT-BR completa — `values-pt/strings.xml` 539/539 (8 lotes) |
| 2026-12-06 | Site Vite+React criado — Home, Busca, Detalhe, tema claro/escuro |
| 2026-12-06 | Beta MK0 congelado (tag `mk0-beta`) + Base MK1 criada |
| 2026-12-06 | Plano da sincronização AniList/MAL/Kitsu definido (6 etapas) |
| 2026-12-06 | Sync implementado — etapas 0–6 + tela Sync, build OK |
| 2026-12-06 | Teste B (AniList+Kitsu) feito pelo usuário |
| 2026-12-06 | Fix CORS MAL: proxy Vite `/mal-api` + erro nomeando o site (commit `d504d7e9`) |
| 2026-12-07 | Fix do mapeamento de IDs — 3 bugs: provider Kitsu gravava o id da entrada da biblioteca em vez do id da mídia, bundle 404 (`anime-list-reduced.json` inexistente) e mapeamento inverso Kitsu→MAL errado |
| 2026-12-07 | Smoke test da sync — `site/scripts/test-sync.mjs` (Node): anime e mangá casando, cobertura de IDs ≥ 93% |
| 2026-12-07 | Teste 2 do usuário (AniList + Kitsu) — **válido**: idênticas 129/144, diffs batendo — artefatos em `Base MK1\Testes\Teste 2\` |
| 2026-12-07 | **MAL operacional** — `site/.env` com `VITE_MAL_CLIENT_ID`, `mal.js` roda em Node (URL direta + env), fase MAL no teste: anime MAL→AniList 99,4% · mangá 99,5% |
| 2026-12-07 | Fix mangá MAL→AniList (0% → 99,5%) — ordem do `resolveIds` reordenada (Kitsu→reverso depois de resolver o Kitsu) |
| 2026-12-07 | Tutorial do client_id **dentro do site** — colapsável na tela Sync + aviso quando falta o `VITE_MAL_CLIENT_ID` |
| 2026-12-07 | Planilha de conferência — `animelink-planilha.csv` (BOM + `;`, resumo no topo) e `.xlsx` (abas Resumo/Anime/Mangá/Não igualáveis) via SheetJS + teste `scripts/test-spreadsheet.mjs` |
| 2026-12-07 | Fix do `diff.csv` (colunas de valor vazias) + erro visível em todos os downloads (antes falhavam em silêncio) |
| 2026-12-07 | **Teste 3 do usuário (3 sites)** executado — artefatos em `Base MK1\Testes\Teste 3\` (AniList 2166 · MAL 1202 · Kitsu 1413; idênticas anime 304 · mangá 34) |
| 2026-12-08 | **Planilha reformulada** — layout com colunas em branco entre grupos (Título, IDs, Status/Progresso/Nota por site), sem Tipo/Categoria; abas por categoria ("Diferença vence") + uma aba por motivo; estilos (divisor azul, cabeçalho claro, largura do título); CSV espelho do XLSX; nova métrica **"Em 2 sites"** no resumo da tela e dos arquivos; `xlsx-js-style` (npm, import dinâmico) substituiu o SheetJS do CDN; `scripts/test-spreadsheet.mjs` reescrito (31 checks OK) |
| 2026-12-08 | **Lote 2 (08/12)** — retry automático (3 tentativas, backoff) nos 3 providers via novo `httpRetry.js` + aviso "Tente novamente em instantes." em qualquer erro da sync; **Resumo da planilha em colunas** ("Em 2 sites"/"Só em 1 site" = 2 linhas, contagens em B–D sempre com `?? 0`); **abas do XLSX recolhíveis** (`outlineLevel=1` + resumo acima); **XML do MAL corrigido para o formato oficial do export** — `my_status` por palavra (não número), datas `0000-00-00`, tags `manga_mangadb_id`/`manga_title`, `<myinfo>` oficial, tags que faltavam (`my_id`, `my_comments`, `my_times_watched`, `my_rewatching`…), `series_type`/`series_episodes` preenchidos quando conhecidos (3 providers passam a buscar `format`/totais) — causa provável do import "Total Entries Added: 0"; testes: `test-spreadsheet.mjs` 33 OK, novo `scripts/test-malxml.mjs` 30 OK, `test-sync.mjs` OK, build OK |

---

## O que NÃO foi feito

- **Planilha nova e XML novo ainda não foram conferidos no navegador**:
  o lote de 08/12 passou nos testes automatizados e no build — falta
  baixar `.csv`/`.xlsx` e `.xml` na aba Exportar e abrir (ver Teste 5)
- **Import do MAL ainda não foi refeito pelo usuário** com o XML
  corrigido (o "Total Entries Added: 0" era do formato antigo)
- Nenhuma modificação no código Kotlin/XML do app em relação ao upstream
  (só o novo `values-pt/`)

---

## Ambiente Android — NÃO preparado (adiado para Base MK1)

| Item | Status |
|---|---|
| JDK 17 | ❌ não instalado (`java` não existe, `JAVA_HOME` vazio) |
| Android Studio / SDK 35 | ❌ não instalado |
| `local.properties` | ❌ não criado (necessário para o build) |
| `apikey.properties` | ❌ não criado (o `app/build.gradle` falha sem ele) |
| Primeiro `assembleDebug` | ❌ nunca executado |

Guia de instalação: `versionamentos\Beta MK0\preparação.txt`
(Essa etapa migrou para a Base MK1 — ver `PLANO.md`)

---

## Pendências imediatas (Base MK1)

### Sincronização — Teste 5 (próximo passo)

**Onde parou:** Em 08/12 foi feito o lote 2 — retry nos 3 sites +
aviso de "Tente novamente em instantes.", Resumo em colunas, abas do
XLSX recolhíveis e **XML no formato oficial do MAL** (correção do
"Total Entries Added: 0"). Tudo passou nos testes automatizados
(`test-spreadsheet` 33 OK · `test-malxml` 30 OK · `test-sync` OK) e no
build. Falta o teste manual (Teste 5):

1. Reiniciar `npm run dev` (o Vite só lê `.env` ao iniciar — o
   `site/.env` já existe com o `VITE_MAL_CLIENT_ID`)
2. Rodar a sync com os 3 sites (`DenkaAkumaPedro` nos três)
3. Aba Exportar: baixar `animelink-planilha.csv` e `.xlsx` — conferir
   no Excel o **Resumo em colunas** ("Em 2 sites" e "Só em 1 site" com
   contagens em B–D) e as **abas recolhíveis** (seta +/- à esquerda)
4. Baixar `animelink-anime.xml` e `animelink-manga.xml` → importar no
   MAL (https://myanimelist.net/import.php) com a opção
   **MyAnimeList Import** (nunca "AniDB Import") — o esperado é
   "Total Entries Added" **> 0** (o valor 0 era do formato antigo)
5. Conferir na lista do MAL se o número de entradas mudou
6. Conferir na tela Sync que erros mostram "… Tente novamente em
   instantes." ao final da mensagem
7. Corrigir bugs que aparecerem e marcar os itens no `PLANO.md`

### Ambiente Android (adiado)

1. Instalar JDK 17 + Android Studio/SDK 35
   (guia: `versionamentos\Beta MK0\preparação.txt`)
2. Criar `local.properties` e `apikey.properties`
3. Primeiro `gradlew.bat assembleDebug`

Revisão pontual da tradução pode ser consultada na tag `mk0-beta`.
