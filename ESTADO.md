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

---

## O que NÃO foi feito

- **Nova planilha ainda não foi conferida no navegador**: a reformulação
  de 08/12 passou nos testes automatizados e no build — falta baixar
  `.csv`/`.xlsx` na aba Exportar e abrir para conferir os estilos/abas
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

### Sincronização (teste com 3 sites feito — falta conferir a planilha nova)

**Onde parou:** O **Teste 3** (07/12, usuário) rodou nos 3 sites
(`DenkaAkumaPedro` nos três) e os números batem — artefatos em
`Base MK1\Testes\Teste 3\`. Em 08/12 a planilha foi reformulada
(layout + estilos + abas por categoria/motivo + métrica "Em 2 sites")
e todos os testes automatizados passaram. Falta conferir o arquivo
novo no navegador/Excel.

1. Reiniciar `npm run dev` (o Vite só lê `.env` ao iniciar — o
   `site/.env` já existe com o `VITE_MAL_CLIENT_ID`)
2. Na aba Exportar: baixar `animelink-planilha.csv` e
   `animelink-planilha.xlsx` — abrir no Excel e conferir Resumo,
   abas por categoria (divisor azul) e abas por motivo
3. Conferir a linha "Em 2 sites: …" no resumo da tela
4. Corrigir bugs que aparecerem
5. Marcar o checkbox da conferência no `PLANO.md`

### Ambiente Android (adiado)

1. Instalar JDK 17 + Android Studio/SDK 35
   (guia: `versionamentos\Beta MK0\preparação.txt`)
2. Criar `local.properties` e `apikey.properties`
3. Primeiro `gradlew.bat assembleDebug`

Revisão pontual da tradução pode ser consultada na tag `mk0-beta`.
