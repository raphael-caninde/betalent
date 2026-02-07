# Psyche Web Apps

## Visão Geral

A **Psyche** é uma empresa especializada em monitoramento e pulverização agrícola utilizando drones e veículos terrestres autônomos.

### Apps

- **Enterprise**: Focado em clientes corporativos, oferece um chat IA para fornecer insights estratégicos sobre análise de safras, previsão de mercado e otimização de investimentos no agronegócio.

- **Producer**: Direcionado ao produtor rural, permite o gerenciamento detalhado da produção agrícola, monitoramento de fazendas e suporte via IA para tomadas de decisão.

## Rodando o Projeto

Este projeto é um monorepo gerenciado pelo **Rush**. Ele contém dois principais aplicativos localizados no diretório **apps**:

- **enterprise**
- **producer**

O gerenciamento de dependências, instalação e atualização são feitos exclusivamente pelo **Rush**.

### Configurando o Ambiente

1. Clone o repositório utilizando SSH (certifique-se de ter a chave SSH configurada):
```bash
git clone git@github.com:Psyche-Aerospace-Turing/web-apps.git
```
- Alternativamente, use HTTPS:
```bash
git clone https://github.com/Psyche-Aerospace-Turing/web-apps.git
```
2. Acesse o diretório do projeto:
```bash
cd web-apps
```
3. Instale as dependências:
```bash
rush install
```
4. Se necessário, atualize as dependências:
```bash
rush update
```
5. Rode um dos apps:
```bash
# Para o Enterprise
cd apps/enterprise
pnpm dev
```
```bash
# Para o Producer
cd apps/producer
pnpm dev
```

Para mais informações sobre o **Rush**, consultar [documentação](https://rushjs.io/).

## Estrutura do Repositório

O repositório é estruturado da seguinte forma:

### Diretórios principais

```
web-apps/
  |-- apps/
  |    |-- enterprise/
  |    |-- producer/
  |-- packages/
  |    |-- shared/
  |    |-- ui/
```

### Diretório apps

O diretório apps contém os aplicativos principais do monorepo:

- **enterprise/**: Desenvolvido com **React**, **TypeScript** e **Tailwind CSS**. Possui integração com APIs externas para obtenção de dados financeiros e de mercado, além de um chat IA para fornecer insights estratégicos.
- **producer/**: Desenvolvido com **React**, **TypeScript** e **Tailwind CSS**, o aplicativo conta com um sistema de gerenciamento de fazendas, mapa multicamadas para monitoramento e chat IA com contexto dinâmico baseado na fazenda selecionada.

### Diretório packages

O diretório packages armazena os pacotes compartilhados entre os projetos **enterprise** e **producer**. Dentro dele, temos:

- **shared/**: Contém funções utilitárias, hooks, models e outros códigos reutilizáveis.
- **ui/**: Contém componentes reutilizáveis e o arquivo theme.css, que define configurações do **Tailwind CSS 4**.

## API

A API utilizada pelos aplicativos enterprise e producer está disponível em um repositório separado.
Para acessar a API, visite o [repositório](https://github.com/Psyche-Aerospace-Turing/api) e siga as instruções do README.

## Boas Práticas

### Dependências

- Sempre que instalar ou atualizar uma dependência de desenvolvimento, utilize o comando:

```bash
rush update
```

- Certifique-se de executar esse comando ao adicionar novas bibliotecas para manter a consistência do projeto.

### Estilos e Temas

- Novas fontes, cores e configurações gerais de estilos compartilhadas devem ser adicionadas no arquivo **theme.css**, localizado no projeto **packages**.

### Componentes e Ícones

- Componentes reutilizáveis devem ser adicionados dentro do diretório **components** no projeto **packages**.
- Ícones devem ser adicionados no diretório **icons**, também dentro de **packages**.

### Internacionalização

- Cada projeto possui arquivos próprios para traduções. Adicione traduções em **todos** os arquivos.
- As traduções ficam dentro do diretório **core/lib/i18n**.

### Estilização Dinâmica

- Sempre utilize a função **cx** para combinar classes do Tailwind de maneira dinâmica.

- Exemplo de uso:

```tsx
import { cx } from "ui/lib/tailwind-utils.ts";

className={cx("w-6 h-6 transition-colors", {
  "text-gray-400": !checked,
  "text-green-500": checked,
})}
```
Esse exemplo aplica text-gray-400 quando checked é false e text-green-500 quando é true.

### Acessibilidade

- Sempre fique atento à **acessibilidade** nos elementos do HTML para garantir uma experiência inclusiva para todos os usuários.
