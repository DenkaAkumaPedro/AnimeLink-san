# PLANO DO PROJETO

> Atualizado em: 2026-12-06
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

## 🔵 Base MK1 — Ambiente Android + APK (ativa)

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

- [ ] Sincronização com MyAnimeList
- [ ] Sincronização com Kitsu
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
