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

---

## O que NÃO foi feito

- **Sync AniList/MAL/Kitsu**: etapas 1–6 ainda não implementadas
  (plano aprovado, docs em `site/docs/SINCRONIZACAO.md`)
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

### Sincronização (em andamento — prioridade)

1. Etapa 0: docs da sync (PLANO/ESTADO + `SINCRONIZACAO.md`)
2. Etapas 1–3: providers AniList, MAL, Kitsu
3. Etapa 4: comparação + mapeamento de IDs
4. Etapa 5: XML de importação (formato MAL)
5. Etapa 6: relatório de não igualáveis
6. Tela Sync + i18n + build

### Ambiente Android (adiado)

1. Instalar JDK 17 + Android Studio/SDK 35
   (guia: `versionamentos\Beta MK0\preparação.txt`)
2. Criar `local.properties` e `apikey.properties`
3. Primeiro `gradlew.bat assembleDebug`

Revisão pontual da tradução pode ser consultada na tag `mk0-beta`.
