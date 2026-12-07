# PLANO DO PROJETO

> Atualizado em: 2026-12-07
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
- [ ] Refazer o Teste 1 (AniList + Kitsu) no navegador — o de 06/12
      ficou inválido (0 itens casando)
- [ ] Teste com os 3 sites reais — requer `site/.env` com
      `VITE_MAL_CLIENT_ID` + reiniciar `npm run dev`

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
