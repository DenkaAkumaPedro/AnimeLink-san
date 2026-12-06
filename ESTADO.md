# ESTADO DO PROJETO

> Atualizado em: 2026-12-06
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

---

## O que NÃO foi feito

- **Sync AniList/MAL/Kitsu**: código das etapas 0–6 pronto, mas
  **ainda não testado com contas reais** (falta `VITE_MAL_CLIENT_ID`
  no `.env` e teste manual do usuário)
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

### Sincronização (etapas 0–6 concluídas — falta teste real)

1. Usuário criar `.env` com `VITE_MAL_CLIENT_ID`
   (guia: `site/.env.example`)
2. Testar com contas públicas reais nos 3 sites
3. Corrigir bugs que aparecerem no teste

### Ambiente Android (adiado)

1. Instalar JDK 17 + Android Studio/SDK 35
   (guia: `versionamentos\Beta MK0\preparação.txt`)
2. Criar `local.properties` e `apikey.properties`
3. Primeiro `gradlew.bat assembleDebug`

Revisão pontual da tradução pode ser consultada na tag `mk0-beta`.
