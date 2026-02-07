# Design System da Clickmax

## O que tem nesse monorepo?

Este monorepo inclui os seguintes packages/apps:

### Apps e Packages

- `docs`: Um boilerplate do projeto Next.js (caso resolvermos criar uma doc profissional para o design-system)
- `ui`: Biblioteca de componentes React do nosso design system + Storybook
- `ui-preset`: Biblioteca tailwind com o tema e configurações do nosso design system

Cada package/app é 100% [TypeScript](https://www.typescriptlang.org/).

### Utilitários

Este monorepo possui alguams ferramentas adicionais já configuradas para você"

- [TypeScript](https://www.typescriptlang.org/) para a verificação da tipagem de maneira estática
- [ESLint](https://eslint.org/) para o linting do código
- [Prettier](https://prettier.io) para a formatação do código

### Build

Para buildar todos os apps e packages, rode o seguinte comando:

```bash
$ pnpm build
```

### Contribuindo

Para contruir neste projeto, siga as seguintes etapas:

```bash
# Escutar modificações em ui-preset
$ pnpm --workspace ui-preset dev

# Escutar modificações em ui e iniciar Storybook para visualizar a construção dos componentes
$ pnpm --workspace ui dev
```

#### Regras

Uma vez que os packages estão rodandos, é necessário se atentar à algumas peculiaridades:

- Todo componente deve seguir uma estrutura padrão de arquivos, por isso, dentro do package `ui` e `ui-preset` foi criado o comando `pnpm generate:component` para auxiliar nesse processo.

- Os testes do componente devem ter 100% de cobertura.

- Após finalizar a estilização dos componentes com o tailwind, é necessário fazer uma análise se os estilos também devem ser movidos para o `ui-preset`. Caso seja necessário, os estilos devem ser adicionados lá (geralmente como um componente, mas depende do caso, possa ser que seja uma animação, etc ...)
  e depois precisa ser refatorado para o `ui` consumir esses estilos a partir das classes geradas pelo `ui-preset`

- Cores que estiverem chumbadas no código deverão ser movidas para o esquema de cores do design-system. Nesse caso, o dev deve comunicar com o designer que uma ou mais cores estão fora da paleta.

- Devemos ter cuidado ao utilizar libs de terceiro que possuem tokens de estilos próprios. Por exemplo, o Radix possui alguns tokens de altura, responsáveis pela animação de slide de um Accordion. Se implementarmos isso no `ui-preset` teremos um problema de compatibilidade, uma vez que esse componente em específico só irá funcionar nos componentes do Radix.

### Problemas comuns

#### O Storybook não está reconhecendo os estilos do tailwind

- Verifique se o package `ui` foi buildado corretamente.

- Reinicie o processo do storybook e do tailwind.

#### Meu IntelliSense do tailwind não está funcionando corretamente

- Reinicie o serviço de IntelliSense do tailwind (ou o próprio VSCode).

- O Intelissense não está disponível para ser utilizado em todos os locais. Existem algumas palavras chaves que ativam ele: a função `cv`, o atributo `className` e o comentário de código `/*tw*/` antes da string que possui as classes tailwind
