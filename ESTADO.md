# ESTADO DO PROJETO

> Atualizado em: 2026-12-06
> MK ativa: **Beta MK0** (tradução + site)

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

---

## O que NÃO foi feito (nenhum código do fork escrito)

- **Tradução PT-BR**: não existe nenhuma pasta `values-pt/` em
  `app/src/main/res/` — nenhuma string traduzida
- **Site**: não existe a pasta `versionamentos\Beta MK0\site\` —
  nenhum arquivo do site criado
- **Sync MAL/Kitsu**: nenhuma referência a myanimelist/kitsu no código
- Nenhuma modificação no código em relação ao upstream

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

## Pendências imediatas (Beta MK0)

1. Lote 1 da tradução (`values-pt/strings.xml`) — piloto, com revisão
   do usuário antes dos lotes 2–8
2. Scaffold do site Vite+React + tela Home
3. Lotes 2–8 da tradução + telas Busca e Detalhe + tema claro/escuro
4. Congelar Beta MK0 (tag `mk0-beta`) — ver `PLANO.md`
