# Webjasper Tenant

## O que tem neste repo?

### Utilitários

Este repo possui algumas ferramentas adicionais já configuradas para você

- [TypeScript](https://www.typescriptlang.org/) para a verificação da tipagem de maneira estática
- [ESLint](https://eslint.org/) para o linting do código
- [Prettier](https://prettier.io) para a formatação do código

## Build

Para buildar a aplicação rode o seguinte comando:

```bash
$ pnpm build
```

Ele gerará uma pasta dist na raíz do projeto

## Contribuindo

Para contribuir neste projeto será necessário ter o pnpm e o node instalados em sua máquina.

Recomendamos ter o asdf para facilitar no controle da versão das ferramentas.

```bash
# Instalar as versões corretas das ferramentas
$ asdf install

# Copiar o arquivo de exemplo de variáveis de ambiente
$ cp .env.example .env

# Instalar dependências
$ pnpm i

# Rodar o projeto
$ pnpm dev
```

### Git

Sempre que for fazer alguma alteração no código, vá para a branch `dev` e certifique-se de que ela está atualizada, executando o comando `git pull`. Depois disso, crie uma nova branch seguindo o padrão `<owner>/<type>/<description>`.

Os commits deverão seguir o padrão do [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/).

### Pull request

Uma vez que você criou a branch a partir de `dev`, fez o código necessário e a finalizou, você deverá abrir uma pull request colocando `Maurício Sousa` como o reviewer dessa PR e apontando o destino da PR para `dev`.

Além disso, sempre que for abrir uma PR, execute antes localmente os comandos de lint (`pnpm lint`) e type check (`pnpm type-check`) para garantir o padrão e a qualidade do código.

A pr deverá ter o título seguindo o mesmo padrão do commit, e na descrição deve conter mais informações sobre a feature em si, e prints e ou vídeos do funcionamento (mobile e desktop), além do link da tela no figma.

Uma vez que a pr esteja aprovada, você deverá fazer o merge utilizando o squash, tudo pela interface do Bitbucket.

### Branches

`dev` é a branch principal de desenvolvimento, todas as novas features e ajustes que não foram para o ar ainda estarão nela.

`main` é a branch que possui o código que está rodando em produção.

`staging` é a branch que possui o código que está sendo testado e homologado para ser liberado para produção.
