# AnimeLink — Sincronização de listas (AniList · MAL · Kitsu)

> Doc de arquitetura · Base MK1 · Atualizado em 2026-12-08
> Versão EN: `SINCRONIZACAO.EN.md`

---

## 1. O que é

O AnimeLink lê a **lista pública** de um usuário em três sites de
rastreamento de anime/manga, **compara** as listas mostrando as
diferenças e **gera arquivos** para igualar as listas nos sites de
origem. Sem backend: tudo roda no navegador.

| Site | Leitura | Auth | Importação |
|---|---|---|---|
| AniList | GraphQL `MediaListCollection(userName)` | nenhuma | aceita XML do MAL |
| MAL | REST `/v2/users/{user}/animelist` | header `X-MAL-CLIENT-ID` | `import.php` (XML formato MAL) |
| Kitsu | JSON:API `/library-entries?filter[userId]` | nenhuma | `settings/imports` (XML do MAL) |

**Descoberta central:** o XML no formato de export do MAL é aceito pelos
3 sites — um gerador único serve para igualar qualquer um.

---

## 2. Escopo

- ✅ Animes **e** mangás
- ✅ Só **listas públicas** (usuário digita o nome de usuário)
- ✅ Só **leitura** + **arquivo de importação** (o usuário importa à mão)
- ❌ Listas privadas / OAuth (futuro)
- ❌ Escrita direta nas APIs / sync automático (futuro)
- ❌ Backend (futuro, se necessário)

---

## 3. Estrutura de código

```
site/src/sync/
  normalize.js          # esquema comum + status/score → normalizado
  httpRetry.js          # fetchWithRetry: 3 tentativas p/ 5xx/408/429/rede
  mapping.js            # IDs entre sites: Kitsu reverso /mappings → bundle
  compare.js            # motor de comparação (Etapa 4)
  report.js             # itens não igualáveis + motivo (Etapa 6)
  export/
    malXml.js           # XML formato MAL: anime.xml + manga.xml (Etapa 5)
    diffCsv.js          # CSV legível das divergências
  providers/
    anilist.js          # Etapa 1
    mal.js              # Etapa 2
    kitsu.js            # Etapa 3
site/src/pages/Sync.jsx # tela do fluxo
site/scripts/test-sync.mjs     # smoke test da camada de sync (Node)
site/scripts/test-spreadsheet.mjs  # smoke test da planilha (Node)
site/scripts/test-malxml.mjs    # smoke test do XML formato MAL (Node)
```

Os 3 providers usam `fetchWithRetry` (`httpRetry.js`): erros
transitórios (HTTP 5xx/408/429 e falha de rede) repetem até 3 vezes
com backoff antes de falhar; erros 4xx (ex.: 401 do MAL) voltam
imediatamente para o chamador tratar. Qualquer erro final exibido na
tela termina com "Tente novamente em instantes."

### Como adicionar um site novo (ex.: Anime-Planet)

1. Criar `providers/<site>.js` exportando
   `async function fetchList(username, type)` → `[]` de entradas no
   esquema comum (seção 4)
2. Registrar o site em `normalize.js` (nome) e em `mapping.js`
   (chave de ID)
3. Se o site aceitar XML do MAL na importação: nada mais a fazer na
   Etapa 5 — só adicionar o link de import na UI
4. Adicionar chaves i18n em `pt-BR.json`

---

## 4. Esquema comum (entrada normalizada)

```js
{
  type: 'anime' | 'manga',
  ids: { anilist: number|null, mal: number|null, kitsu: number|null },
  titles: { romaji, english, native, synonyms: [] },
  status: 'watching' | 'completed' | 'on_hold' | 'dropped'
        | 'planning' | 'rewatching',
  progress: number,            // eps assistidos / caps lidos
  progressVolumes: number|null,
  score: number|null,          // sempre escala 0–10 (aceita .5)
  repeat: number|null,
  startedAt: {y,m,d}|null,
  finishedAt: {y,m,d}|null,
  notes: string|null,
  format: string|null,         // tipo da mídia (TV, MOVIE, manga…)
  episodes: number|null,       // total de episódios (anime)
  chapters: number|null,       // total de capítulos (mangá)
  volumes: number|null,        // total de volumes (mangá)
  source: 'anilist'|'mal'|'kitsu'
}
```

---

## 5. Tabelas de conversão (fixas)

### Status → normalizado

| Normalizado | AniList | MAL | Kitsu |
|---|---|---|---|
| watching | CURRENT | watching | current |
| completed | COMPLETED | completed | completed |
| on_hold | PAUSED | on_hold | on_hold |
| dropped | DROPPED | dropped | dropped |
| planning | PLANNING | plan_to_watch | planned |
| rewatching | REPEATING | *(n/a — completed + repeat)* | reconsuming |

### Score → 0–10

| Origem | Conversão |
|---|---|
| AniList | `score / 10` (API devolve 0–100) |
| MAL | direto (0–10) |
| Kitsu | `ratingTwenty / 2` (2–20 → 1–10) |

### Status normalizado → palavra MAL (para XML)

O export oficial do MAL usa **palavras** em `my_status` (não números —
o formato numérico faz o importador descartar as entradas, gerando
"Total Entries Added: 0"):

| Normalizado | Anime `my_status` | Mangá `my_status` |
|---|---|---|
| watching | Watching | Reading |
| completed | Completed | Completed |
| on_hold | On-Hold | On-Hold |
| dropped | Dropped | Dropped |
| planning | Plan to Watch | Plan to Read |
| rewatching | Completed (+ `my_rewatching=1`) | Completed (+ `my_rereading=YES`) |

`series_type` (só anime) recebe o tipo em maiúsculas (`TV`, `Movie`,
`OVA`…) a partir do `format` do provider (`AniList format` /
`MAL media_type` / `Kitsu subtype`); vazio quando desconhecido.

---

## 6. Mapeamento de IDs entre sites

Ordem de resolução para cada entrada (`mapping.js`):

1. **MAL/AniList → Kitsu**: API pública
   `GET https://kitsu.io/api/edge/mappings?filter[external_site]=<site>&filter[external_id]=<id>&include=item`
   - `external_site`: `myanimelist/anime`, `myanimelist/manga`,
     `anilist/anime`, `anilist/manga`
2. **Kitsu → MAL/AniList** (se ainda faltar algum ID): endpoint reverso
   `GET https://kitsu.io/api/edge/{anime|manga}/{kitsuId}/mappings`
   — procura nas mappings da mídia os `externalSite`
   `myanimelist/<tipo>` e `anilist/<tipo>`
3. **Fallback**: bundle estático do repositório `Fribb/anime-lists`
   (`anime-list-mini.json` — tem `mal_id` / `anilist_id` / `kitsu_id`;
   **só anime**) — baixado 1× e cacheado em memória durante a sessão

> O `idMal` do AniList (Etapa 1) já vem de graça na query e continua
> sendo a âncora preferida. Sem ID em comum → entra no relatório da
> Etapa 6 (`NO_MAPPING`).

### Erro conhecido (corrigido em 2026-12-07)

O Teste 1 (06/12) casou **0** itens entre AniList e Kitsu por 3 bugs:

1. `providers/kitsu.js` gravava o **id da entrada da biblioteca**
   (ex.: `58964480`) em `ids.kitsu` em vez do **id da mídia**
   (ex.: `12268`) — o endpoint de mappings respondia 404
2. O bundle usava `anime-list-reduced.json` (**404** — o arquivo real
   com IDs é `anime-list-mini.json`)
3. O mapeamento inverso Kitsu→MAL consultava
   `filter[external_site]=myanimelist` com o id do Kitsu (nunca acha)

Verificado por `node scripts/test-sync.mjs` (anime + mangá, cobertura
≥ 93% e itens casando nos dois lados).

### Erro conhecido 2 — mangá sem AniList (corrigido em 2026-12-07)

No Teste 3 a cobertura **MAL → AniList no mangá era 0%**: a ordem antiga
só chamava o endpoint reverso quando o `kitsu_id` **já vinha na entrada**,
mas entradas do MAL resolviam o Kitsu depois (passo 1) e nunca voltavam
ao reverso — e o bundle só cobre anime. Reordenado: primeiro resolve
MAL/AniList → Kitsu, depois Kitsu → MAL/AniList para completar o que
falta. Mangá MAL → AniList subiu de **0% para 99,5%**
(`node scripts/test-sync.mjs DenkaAkumaPedro DenkaAkumaPedro DenkaAkumaPedro`).

---

## 7. Comparação (Etapa 4)

- Âncora: **MAL ID** quando existe; senão AniList; senão Kitsu
- Categorias de saída (partição exclusiva por grupo):
  - `onlyIn: { anilist, mal, kitsu }` — presente só em 1 site
  - `statusDiff` / `progressDiff` / `scoreDiff` — valores por site
    (um item com campos divergentes **não** conta como "em 2 sites")
  - `identical` — presente em **todos** os sites ativos com a lista
    não-vazia **e** com todos os campos iguais
  - `twoSite` — contagem por par (`anilist+mal`, `anilist+kitsu`,
    `mal+kitsu`) de itens presentes em exatamente 2 sites **e** com os
    campos iguais (os divergentes ficam em `diff`)
  - `unmapped` — sem ID em comum (→ Etapa 6)
- `activeCount` = sites com lista não-vazia (espelha `compareLists`)

---

## 8. Arquivos de importação (Etapa 5)

Gerados no **formato oficial de export do MAL** (XML):

- `animelink-anime.xml` — anime
- `animelink-manga.xml` — manga

Garantias do formato (alinhadas ao export oficial — ver
`mal-standard.md` e a seção 5): `my_status` por **palavra**, datas
`0000-00-00` quando desconhecidas, tags oficiais completas (`my_id`,
`my_comments`, `my_times_watched`, `my_rewatching`, `my_discuss`,
`my_sns`, `update_on_import`…), mangá com `manga_mangadb_id` /
`manga_title` / `manga_volumes` / `manga_chapters` e `<myinfo>` com
`user_export_type` + `user_total_*`. Entradas sem MAL ID ficam de fora.

Onde importar:

| Site | Onde |
|---|---|
| MAL | https://myanimelist.net/import.php — opção **MyAnimeList Import** (nunca "AniDB Import") |
| AniList | Settings → Import → MyAnimeList |
| Kitsu | https://kitsu.io/settings/imports |

Bônus para conferência:

- `animelink-diff.csv` — uma linha por divergência
  (`type, category, key, mal_id, title, field, anilist, mal, kitsu`);
  colunas de valor vazias = site não divergente naquele campo
- `animelink-planilha.csv` e `animelink-planilha.xlsx` — **mesmo
  formato nos dois** (o CSV espelha as abas do XLSX), separador `;` +
  BOM UTF-8 no CSV (abre no Excel pt-BR com duplo clique):
  1. **Resumo** — totais por fonte (total/anime/mangá) + contagem por
     categoria (Idêntico em todas as listas · Em 2 sites · Só em 1
     site · Diferença (campos) · Sem mapeamento) + bloco de não-iguais
     por motivo. As métricas **"Em 2 sites"** e **"Só em 1 site"** são
     2 linhas cada (rótulo + nomes dos sites / contagens), com as
     contagens nas colunas **B–D** (sempre 3 colunas; sem valor → `0`)
  2. **Anime / Mangá** — 1 linha por título com coluna de título,
     IDs (MAL, AniList, Kitsu) e Status/Progresso/Nota **por site**
     (colunas separadas por colunas em branco); sem Tipo/Categoria
  3. **Uma aba por categoria** na ordem: Idêntico em todas as listas ·
     Diferença (campos) · Em 2 sites · Só em 1 site · Sem mapeamento —
     seção com divisor de cor no topo (o CSV usa a mesma seção como
     divisor de linha). As linhas de cada seção ficam **recolhíveis**
     no Excel (outline `level=1` com resumo acima — seta +/- à
     esquerda agrupa/collapse a seção sob o divisor)
  4. **Uma aba por motivo** dos itens não igualáveis (substitui a
      antiga aba "Não igualáveis" agregada)
- Estilos do XLSX: `xlsx-js-style` (SheetJS com suporte a estilos,
  npm oficial — o `xlsx` do CDN foi removido). Divisores com fundo
  azul `4472C4` + fonte branca em negrito, cabeçalhos com fundo
  `D9E1F2`, coluna do título com largura fixa. Carregado sob demanda
  (import dinâmico) para não pesar no bundle inicial

Falhas ao gerar/baixar qualquer arquivo aparecem na tela da aba Exportar
(antes falhavam em silêncio).

Limitações do import (levam à Etapa 6): import **não remove** entradas
extras, pode não sobrescrever notas dependendo das opções do site, e
só carrega entradas com MAL ID.

---

## 9. Motivos de não igualar (Etapa 6)

| Código | Motão | Ação sugerida |
|---|---|---|
| `NO_MAPPING` | sem ID em comum entre sites | busca manual no site de destino |
| `NOT_ON_TARGET` | mídia não existe no site de destino | ignorar |
| `STATUS_UNREPRESENTABLE` | status sem equivalente | ajustar manual |
| `SCORE_PRECISION` | perda na conversão de escala | aceitar ou ajustar |
| `PRIVATE_HIDDEN` | entrada privada/oculta não lida | tornar pública ou ignorar |
| `NO_DELETE_VIA_IMPORT` | import só adiciona/atualiza | excluir manual no site |
| `PROGRESS_CAP` | progresso > nº de episódios conhecidos | corrigir manual |

---

## 10. Configuração

| Variável | Onde | Obrigatória |
|---|---|---|
| `VITE_MAL_CLIENT_ID` | `site/.env` | sim (para Etapa 2) |

Registrar client_id: https://myanimelist.net/apiconfig (gratuito).
O client_id do MAL é informação pública (não é segredo).

A própria tela **Sincronizar** ensina: aviso vermelho quando o site foi
compilado sem a variável + tutorial colapsável
**"Como pegar o client_id do MAL?"** com o passo a passo do formulário
do MAL (App type = `web`, Homepage = repositório, Purpose = `hobbyist`,
Non-Commercial → Submit → Edit → copiar Client ID).

Testes Node (não usam navegador):

- `node scripts/test-sync.mjs <anilist> <kitsu> [mal]` — carrega
  `site/.env` manualmente (Node não lê sozinho) e valida cobertura
  e comparação com até 3 sites
- `node scripts/test-spreadsheet.mjs` — valida CSV/BOM/colunas, o XLSX
  (estilos, abas, outline) e o Resumo em colunas
- `node scripts/test-malxml.mjs` — valida o XML gerado contra o
  formato oficial do export MAL (status por palavra, datas
  `0000-00-00`, tags obrigatórias, `<myinfo>`)

### CORS e proxy (MAL)

A API do MAL **não envia cabeçalhos CORS** — o navegador bloqueia
requisições diretas do frontend (`Failed to fetch`). Em **desenvolvimento**
o Vite resolve com um proxy: o navegador chama `localhost:5173/mal-api/...`
e o servidor do Vite repassa para `api.myanimelist.net` (mesmo origin,
sem CORS).

- `vite.config.js` → `server.proxy['/mal-api']`
- `providers/mal.js` → `API_URL = '/mal-api/v2'` no navegador e
  `https://api.myanimelist.net/v2` fora dele (Node/sem proxy)

Em **produção** (site publicado) o proxy do Vite não existe — será
necessário um backend mínimo ou Cloudflare Worker para repassar as
requisições do MAL. AniList e Kitsu enviam `Access-Control-Allow-Origin: *`
e funcionam direto do navegador sem proxy.

---

## 11. Referências de API

- AniList: https://docs.anilist.co/guide/graphql/queries/media-list
- MAL: https://myanimelist.net/apiconfig/references/api/v2
- Kitsu: https://kitsu.docs.apiary.io/ · mappings:
  `GET /api/edge/mappings`
- Formato XML MAL: export em https://myanimelist.net/panel.php?go=export
