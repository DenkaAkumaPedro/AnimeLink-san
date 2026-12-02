# REGRAS DE OPERAÇÃO

Regras que valem para **toda** interação neste projeto.
Estas regras têm prioridade sobre o costume, sobre a pressa e sobre suposições.

---

## 1. SEMPRE verificar os arquivos antes de tomar qualquer decisão

Esta é a regra mais importante. Ela vem **antes** de qualquer outra.

### Antes de decidir o que fazer

1. **Ler o arquivo.** Precisa ler o conteúdo atual com a ferramenta de leitura
   antes de editar. Nunca editar às cegas.
2. **Listar a pasta.** Antes de criar arquivo, verificar se ele já existe e se
   o caminho é o destino pretendido.
3. **Ler os vizinhos.** Antes de criar um arquivo novo, ler os arquivos
   semelhantes que já existem e seguir o estilo deles — nomes, estrutura,
   convenções, idioma dos comentários.
4. **Nunca sobrescrever sem ler.** Se o conteúdo existente não foi lido, não
   pode ser substituído.
5. **Não inventar o que existe.** Se não tem certeza do que há no arquivo, o
   comportamento correto é ler — não supor. Se ainda assim não der para ler
   (bloqueado, corrompido, sem permissão), dizer isso em vez de chutar.
6. **Se o arquivo não existir**, confirmar que o caminho é realmente o alvo
   certo antes de criar. Não presumir que a pasta existe.

### Por quê

Um arquivo que não foi lido pode:
- ter uma configuração que já resolve o problema
- ter uma restrição que quebra o plano
- ter estilo que, se ignorado, gera código inconsistente com o resto

Supor causa retrabalho. Ler, não.

---

## 2. Escopo de escrita — caminho absoluto e único

**Só pode criar, editar, renomear ou apagar arquivos dentro desta pasta:**

```
D:\Arquivos Pessoais\Arquivos de Denka Akuma HD\Meus Projetos\VSCode\AnimeLink-san
```

Tudo que estiver **fora** desse caminho está **fora do escopo**. Sem exceção
implícita, sem "só dessa vez".

### Leitura fora da pasta

Leitura fora do escopo só é permitida em dois casos:

- **Pesquisa online** — documentação, tutoriais, páginas relevantes para o
  que está sendo feito.
- **Forks e repositórios citados em arquivos do projeto** — por exemplo, o
  upstream `zend10/AL-chan` citado no README, ou outros forks referenciados
  em docs do projeto.

A ideia desta regra é **evitar ler arquivos que não são necessários para o
projeto e gastar dados sem motivo**. Fora desses casos, não ler fora da pasta.

### O que isso bloqueia explicitamente

Escrita fora da pasta está proibida em qualquer circunstância — inclusive em
pastas vizinhas de `Meus Projetos`, na pasta `VSCode` e em qualquer outro
lugar do disco.

---

## 3. Permitido dentro da pasta do projeto

- Ler, criar, editar, renomear e listar arquivos em qualquer ponto do projeto
  (raiz, `versionamentos\`, código, docs)
- Compilar o projeto (saída vai para as pastas `build\` da própria árvore)
- Rodar testes e scripts que estão dentro da pasta
- Instalar dependências que o projeto usa (via Gradle, resolvidas dentro do
  projeto)

---

## 4. Proibido

### Fora da pasta
- Criar, editar, renomear ou apagar arquivo em qualquer outro lugar do disco
- Modificar qualquer pasta acima da pasta do projeto

### No sistema
- Instalar pacotes globais (`npm install -g`, `pip install`, `dotnet tool
  install`)
- Alterar `PATH`, variáveis de ambiente, registro do Windows
- Instalar, desinstalar ou atualizar software do sistema

### Git
- `git commit` e `git push` **automáticos autorizados**: sempre que houver
  mudanças nesta pasta do projeto, commitar e enviar ao GitHub (pedido
  explícito do usuário, vale até que ele peça o contrário)
- Repositório: `github.com/DenkaAkumaPedro/AnimeLink-san` — é a única
  escrita permitida fora da pasta do projeto
- `git tag` — a cada congelamento de uma pasta MK (ver seção 8)
- Proibido: `git push --force`, reescrever histórico (`rebase`, `commit
  --amend` já publicado), mexer em branches, fazer push para o `upstream`
  (`github.com/zend10/AL-chan`)

### Segurança e segredo
- **Nunca** escrever as chaves do `apikey.properties` (`YOUTUBE_API_KEY`,
  `SPOTIFY_API_KEY`) em nenhum arquivo versionável — nem em código, nem em
  `.md`, nem em config. Elas ficam só no `apikey.properties` (que está no
  `.gitignore`)
- Nunca commitar `local.properties`, `apikey.properties`, `*.jks`,
  `*.keystore`, `google-services.json`
- Nunca remover regras do `.gitignore` que protegem esses arquivos
- Nunca devolver, logar ou exibir chave de usuário na saída do terminal

### Pastas MK congeladas
- **Nunca editar nada dentro de uma pasta MK que já foi congelada.** Toda
  mudança acontece apenas na MK ativa (ver seção 8)

### Código do projeto
- Não adicionar dependência, framework ou biblioteca que o projeto não use
  sem o usuário pedir
- Não implementar item do backlog do `PLANO.md` sem o usuário pedir

---

## 5. Quando travar num impasse

Se a solução exigir sair do escopo:

1. **Parar.**
2. **Perguntar ao usuário**, dizendo o que é preciso, por quê, e o que quebra
   se não for feito.
3. **Esperar resposta.**

O que **não** é aceitável: improvisar um contorno, usar caminho absoluto
"só por garantia", escrever em pasta vizinha, ou criar script que burla a
restrição.

---

## 6. Como trabalhar neste projeto

- Ao iniciar a sessão, ler `ESTADO.md` junto com `PLANO.md` e `REGRAS.md`
- Escrever em **português**, sem exagero
- Seguir o estilo e as convenções que já existirem nos arquivos
- Não adicionar comentário de código sem o usuário pedir
- Preferir a menor mudança que resolve o pedido
- Ao terminar, rodar a checagem que existir (build, testes) e dizer o
  resultado — se o ambiente não permitir rodar, dizer isso em vez de assumir
  que passou
- Se algo ficou incerto, dizer que ficou incerto — não assumir que passou
- Manter o `PLANO.md` atualizado quando o escopo mudar

---

## 7. Documentação nos dois idiomas

Todo documento importante do projeto existe **em PT-BR e em inglês**:

- Tanto faz qual é o principal e qual é a cópia — **o importante é ter os
  dois**. Não existe hierarquia entre os idiomas.
- Convenção de nome: `<nome>.md` (um idioma) + `<nome>.EN.md` (o outro).
  Qualquer um dos dois pode ser o `.md` sem sufixo.
- Exemplos atuais: `README.md` (PT-BR) + `README.EN.md` (EN),
  `REGRAS.md` + `REGRAS.EN.md`, `ESTADO.md` + `ESTADO.EN.md`,
  `PLANO.md` + `PLANO.EN.md`
- Quando um documento muda, **o par é atualizado na mesma sessão** — nunca
  deixa um idioma desatualizado em relação ao outro

---

## 8. Sistema MK — versão do projeto por etapas

O projeto é dividido em **etapas MK**, cada uma morando em uma pasta própria
dentro de `versionamentos\`:

```
versionamentos\
├── Beta MK0\      ← etapa de preparação (atual)
├── Base MK1\      ← próximas etapas...
└── Modelo MK2\
```

### Onde o projeto mora

- O **projeto vivo** (código, build, docs do app) mora **dentro da MK ativa**
  e é versionado pelo git normalmente
- Os **docs de governança** (`REGRAS.md`, `ESTADO.md`, `PLANO.md`,
  `README.md`, `LICENSE`) ficam **na raiz do repo** — valem para todas as
  etapas
- Pastas MK antigas permanecem no repo como **referência congelada**

### Regras da MK ativa

- Toda mudança acontece na MK ativa (a mais recente)
- Os arquivos locais não versionados (`apikey.properties`,
  `local.properties`) vivem dentro da MK ativa

### Ao fim de cada etapa (congelamento)

1. Ter o `ESTADO.md` e o `PLANO.md` atualizados
2. Criar a tag git apontando para o commit exato (ex.: `mk0-beta`,
   `mk1-base`, `mk2-modelo`)
3. Declarar a MK **congelada** — a partir daí, somente leitura (regra 4)
4. Copiar a MK ativa para a nova MK da próxima etapa, **incluindo os
   arquivos gitignored** (`apikey.properties`, `local.properties`) — afinal,
   o projeto mora na pasta nova a partir de então
5. Passar a trabalhar na nova MK

### Por quê

- Cada etapa fica congelada para consulta sem depender de git
- A tag git guarda o ponto exato no histórico
- Disco: ~22 MB por MK. No GitHub quase não pesa (o git deduplica arquivos
  iguais)

---

## 9. Resumo em uma linha

> Ler antes de decidir. Escrever só dentro da pasta do projeto. Docs nos dois
> idiomas. Trabalhar só na MK ativa. Fora disso, perguntar.
