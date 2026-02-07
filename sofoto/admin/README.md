# Só Foto

Só Foto é um projeto de aplicação web desenvolvido em React com Vite e Typescript.

Além disso, a interface de usuário é construída utilizando a biblioteca de componentes Chakra UI.

Este projeto também utiliza o gerenciador de pacotes PNPM.

<br>

# Desenvolvimento

Para rodar o projeto nas versões corretas busque instalar o [asdf](https://asdf-vm.com/guide/getting-started.html) em sua máquina.

Após instalar o asdf, instale também o plugin para [pnpm](https://github.com/technikhil314/asdf-pnpm) dele.


Usaremos o [Git flow](https://www.atlassian.com/git/tutorials/comparing-workflows/gitflow-workflow) e o [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/).

Com isso, temos a branch develop, que será usada como base para todo o desenvolvimento.

Todas as branches devem ser criadas a partir dela.

A branch main é única e exclusivamente para subir pacotes de features e hotfixes.

Todo commit passará por um processo de lint. Caso o seus commits não estejam passando por esse processo, apague sua node_modules e instale os pacotes novamente.

<br>

# Instalação e Uso

Para executar a aplicação localmente, siga os seguintes passos:

1. Clone este repositório para sua máquina local.
2. Navegue para o diretório raiz do projeto e execute o comando `pnpm install` para instalar as dependências utilizando o PNPM.
3. Execute o comando `pnpm start` para iniciar o servidor de desenvolvimento.
4. Acesse a aplicação no seu navegador em http://localhost:5173.

# Arquitetura

## Repository

Os repositories são responsáveis por se **comunicar com a api**.

Toda chamada de função que vá buscar ou enviar um dado para um servidor deve ser executado nesta camada da aplicação.

## Services

Os services se **comunicam com os repositories**, logo toda chamada a uma api passa pelo service, mas é delegada para o repository.

Também é a camada que vai possuir as **lógicas** e as **regras de negócio** da aplicação.

A ideia é que ao consumir um service, você já obtenha os dados prontos e tratados.

Cada service deverá seguir o padrão já existente de implementação e exportação.

- Services que funcionam como query deverão receber os parâmetros no próprio service e retornar os dados.

- Services que funcionam como mutation deverão possuir uma função assíncrona `execute` - que irá receber os parâmetros, fazer as lógicas necessárias e retornar os dados - e retornar a função execute e, caso necessário, o status da requisição (isLoading, isFecthing, ...)

## Erros

Os erros são tratados globalmente em um middleware, mas é possível tratar especificamente de duas formas:

1. Criar um Custom error dentro da classe ActionError
2. Adicionar o endpoint na blacklist (dentro de error.ts)

## Model

Possui os modelos das entidades de nossa aplicação

Cada model deverá seguir o padrão já existente de nome e exportação.

<br>

# Testes

A ideia aqui dos testes não está atrelada a ter cobertura.

Os testes devem ser feitos em itens CORES da aplicação, ou seja, em sua grande parte os testes serão voltados para os helpers e alguns componentes.

<br>

# Versionamento

A aplicação trabalha com o [versionamento semântico](https://semver.org/lang/pt-BR/)

Se a versão do package.json bater com a versão da tag mais recente (no momento do deploy) a pipeline irá falhar.

Se isso ocorrer, significa que você esqueceu de atualizar a versão no package.json antes de subir.

Nesse caso, suba o ajuste da versão e rode a pipeline novamente.

<br>

# Merge Request e Code Review

Cada merge request deverá conter no máximo 25 changes.

Caso a sua feature vá ultrapassar essa quantidade, ela deve ser quebrada em duas ou mais branches e ser revisada por partes.

<br>

# Build

Para criar uma versão otimizada para produção da aplicação, execute o comando `pnpm run build`.

Isso irá gerar uma pasta build com os arquivos otimizados.

Para testar a build, instale o pacote `serve` globalmente e execute o comando `serve -s dist`, que irá iniciar um servidor local para servir os arquivos otimizados.
