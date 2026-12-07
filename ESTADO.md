# ESTADO DO PROJETO

> Atualizado em: 2026-12-07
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

---

## O que NÃO foi feito

- **Sync AniList/MAL/Kitsu**: código pronto (etapas 0–6 + fix CORS +
  fix do mapeamento), mas **falta o teste com os 3 sites** (usuário
  precisa criar `.env` com `VITE_MAL_CLIENT_ID` e reiniciar o dev
  server)
- **Teste 1 (06/12) ficou inválido**: casou 0 itens por 3 bugs de
  mapeamento (corrigidos em 07/12) — precisa ser **refeito**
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

### Sincronização (código pronto — testes pendentes)

**Onde parou:** teste B (06/12) rodou mas ficou inválido (0 itens
casando) →3 bugs de mapeamento corrigidos em 07/12 e validados com o
smoke test (`node site/scripts/test-sync.mjs` — anime e mangá OK).
Falta refazer o teste no navegador e validar os 3 sites juntos.

1. Usuário criar `site/.env` com `VITE_MAL_CLIENT_ID`
   (guia: `site/.env.example` · registro: myanimelist.net/apiconfig)
2. Reiniciar `npm run dev` (o Vite só lê `.env` ao iniciar)
3. **Refazer o Teste 1** (AniList + Kitsu) no navegador — agora com
   itens casando (idênticas/diffs > 0) e salvar em
   `Base MK1\Testes\Teste 1\`
4. Testar com os 3 sites marcados + usernames públicos reais
5. Corrigir bugs que aparecerem no teste
6. Marcar o checkbox do teste real no `PLANO.md`

### Ambiente Android (adiado)

1. Instalar JDK 17 + Android Studio/SDK 35
   (guia: `versionamentos\Beta MK0\preparação.txt`)
2. Criar `local.properties` e `apikey.properties`
3. Primeiro `gradlew.bat assembleDebug`

Revisão pontual da tradução pode ser consultada na tag `mk0-beta`.
