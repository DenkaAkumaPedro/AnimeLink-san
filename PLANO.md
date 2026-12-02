# PLANO DO PROJETO

> Atualizado em: 2026-12-02
> Regras: ver `REGRAS.md` · Estado atual: ver `ESTADO.md`

---

## Etapa atual — Beta MK0: Preparação

- [x] Fork do AL-chan criado (base v2.1.3)
- [x] README traduzido para PT-BR
- [x] `preparação.txt` — guia de instalação do ambiente
- [x] `REGRAS.md` / `ESTADO.md` / `PLANO.md` criados (PT-BR + EN)
- [x] Projeto movido para `versionamentos\Beta MK0\`
- [ ] Instalar JDK 17 (guia: `versionamentos\Beta MK0\preparação.txt`)
- [ ] Instalar Android Studio + SDK 35
- [ ] Criar `local.properties` (caminho do Android SDK)
- [ ] Criar `apikey.properties` (`YOUTUBE_API_KEY`, `SPOTIFY_API_KEY` —
      placeholders servem para debug)
- [ ] Primeiro `gradlew.bat assembleDebug` funcionando
- [ ] **Congelar Beta MK0**: `ESTADO.md`/`PLANO.md` atualizados → tag
      `mk0-beta` → copiar para `versionamentos\Base MK1\`

---

## Próxima etapa — Base MK1: Primeiras modificações e correções de bugs

- [ ] Tradução PT-BR do app — criar `app/src/main/res/values-pt/` e
      traduzir `strings.xml` (572 linhas)
- [ ] Verificar/ajustar formatação de datas e números em PT-BR
- [ ] Correções de bugs que aparecerem durante os testes
- [ ] Testes manuais do app instalado no dispositivo/emulador
- [ ] **Congelar Base MK1**: tag `mk1-base` → copiar para
      `versionamentos\Modelo MK2\`

---

## Etapa seguinte — Modelo MK2: Expansão

- [ ] Sincronização com MyAnimeList
- [ ] Sincronização com Kitsu
- [ ] (itens a definir)

---

## Etapas futuras — MK3+

- [ ] A definir quando as anteriores estiverem congeladas

---

## Notas

- Cada etapa mora em `versionamentos\<nome da MK>\` — ver seção 8 do
  `REGRAS.md`
- Ao congelar: atualizar `ESTADO.md` + `PLANO.md`, tag git, copiar para a
  próxima MK (incluindo `apikey.properties` e `local.properties`)
- Backlog do projeto original (não do fork): `docs/plan.html`
