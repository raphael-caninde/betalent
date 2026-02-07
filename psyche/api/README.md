# Psyche

## Rodando o Projeto

### DevContainer

Para executar o DevContainer é preciso da extensão `ms-vscode-remote.vscode-remote-extensionpack` instalada no VSCode.

1. Clique no canto inferior esquerdo.
    - ![{381676884-58f2805b-1a42-4dc4-98bd-4a0f06e9e25f}](./assets/381676884-58f2805b-1a42-4dc4-98bd-4a0f06e9e25f.png)
1. Clique em reopen in container.
    - ![{381677283-7430ba0c-7ae7-40dd-8fcb-e79c5875e40d}](assets/381677283-7430ba0c-7ae7-40dd-8fcb-e79c5875e40d.png)

## Env

### Configurando Local

Faça o export da key usando o token valido de desenvolvimento (pegar com alguém do time).

```bash
export DOTENV_KEY="dotenv://:key_123@dotenv.org/vault/.env.vault?environment=development"
# Esse token não é valido!
```

Rodar o comando `pnpm env:sync` para criar o arquivo `.env`.

> O `pnpm env:sync` roda automaticamente no inicio do DevContainer

## Certificado SSL

Para usar HTTPS, deve ser feita a instalação do arquivo `psyche.localhost.crt` localizado na pasta `ops/dev`. O certificado deve ser instalado como um ROOT CA.

> Deve ser instalado fora do DevContainer.

### Instalação

#### Windows

1. Dois cliques no arquivo `psyche.localhost.crt`.
2. Clique em `Instalar certificado`.
3. Clique em `Avançar`.
4. Selecione a opção `Colocar todos os certificados no repositório a seguir`.
5. Clique em `Procurar`.
6. Selecione `Autoridade de Certificação Raiz Confiável`.
7. Clique em `Ok`.
8. Clique em `Avançar`.
9. Clique em `Concluir`.

#### Mac

1. Abra o **Acesso às Chaves** (Keychain Access). Você pode encontrá-lo via Spotlight ou em **Aplicativos > Utilitários > Acesso às Chaves**.
2. Na categoria lateral, selecione **Sistema** em **Chaves**.
3. Arraste o arquivo `psyche.localhost.crt` localizado em `ops/dev` para a lista de certificados em **Sistema**.
4. Insira sua senha de usuário quando solicitado.
5. Localize o certificado `psyche.localhost.crt` que você acabou de adicionar e clique duas vezes nele.
6. Expanda a seção **Confiar** (Trust) clicando na seta ao lado.
7. Defina **Quando utilizar este certificado** (When using this certificate) para **Sempre Confiar** (Always Trust).
8. Feche a janela. Você pode ser solicitado a inserir sua senha novamente para confirmar as alterações.

#### Linux

As instruções podem variar dependendo da sua distribuição, mas aqui estão os passos gerais:

1. Copie o arquivo `psyche.localhost.crt` localizado em `ops/dev` para o diretório de certificados confiáveis do sistema:

   - Para distribuições baseadas em **Debian/Ubuntu**:

     ```bash
     sudo cp ops/dev/psyche.localhost.crt /usr/local/share/ca-certificates/psyche.localhost.crt
     ```

   - Para distribuições baseadas em **Fedora/CentOS/RHEL**:

     ```bash
     sudo cp ops/dev/psyche.localhost.crt /etc/pki/ca-trust/source/anchors/psyche.localhost.crt
     ```

2. Atualize o repositório de certificados:

   - Para **Debian/Ubuntu**:

     ```bash
     sudo update-ca-certificates
     ```

   - Para **Fedora/CentOS/RHEL**:

     ```bash
     sudo update-ca-trust
     ```

3. Verifique se o certificado foi instalado corretamente:

   ```bash
   openssl s_client -connect api.psyche.localhost:443 -CApath /etc/ssl/certs
   ```

Agora, seu sistema Linux deve reconhecer e confiar no certificado SSL para `psyche.localhost`.

## Database

### Prisma Schema

Deve ser separado cada schema do banco em um arquivo.

Cada model deve seguir a seguinte ordem:

- `id`
- `createdAt`
- `updatedAt`
- `deletedAt`
- Definição da relação
- Campos normais
- Referência da relação

```prisma
model Examples {
  id        String    @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
  createdAt DateTime  @default(now())
  updatedAt DateTime  @default(now()) @updatedAt
  deletedAt DateTime?

  relationId String    @map("relation_id") @db.Uuid
  relation   Relation  @relation(fields: [relationId], references: [id])

  relation2Id String     @map("relation2_id") @db.Uuid
  relation2   Relation2  @relation(fields: [relation2Id], references: [id])

  name String @db.Text 

  OtherTableRelations   OtherTableRelations[]
  OtherTable2Relations  OtherTable2Relations[]

  @@map("examples")
  @@schema("db_schema_name")
}
```

**Atenção às quebras de linhas entre os blocos.**

#### Uso do `text`

Após algumas pesquisas, percebeu-se que é melhor usar um campo `text` no lugar de `varchar` com limite de caracteres. Em termos de performance, a diferença é mínima.

### Seed

Execute um arquivo de seed usando o seguinte comando no terminal:

```bash
docker exec -it psyche-api pnpm tsx src/bootstrap/database/seeds/[arquivo].ts
```

### Migrations

Migrations são arquivos que registram e automatizam alterações na estrutura do banco de dados, possibilitando que todos os ambientes permaneçam sincronizados. Elas permitem adicionar, alterar ou remover tabelas, colunas e índices, garantindo um histórico e maior segurança nas mudanças.

#### Como criar uma nova migration

Geralmente, para criar uma nova migration, basta rodar um comando associando um nome intuitivo à mudança que será realizada. Caso esteja usando Prisma, por exemplo:

```bash
pnpm db:migrate:dev
```

Isso cria um novo arquivo de migration no histórico do seu projeto e aplica imediatamente as alterações no banco de dados local. Lembre-se de usar nomes de migrations descritivos, para facilitar a identificação do que foi alterado.

#### Execução das migrations

Para rodar as migrations, execute:

```bash
pnpm db:migrate
```

Este comando garante que as alterações pendentes do seu histórico de migrations sejam aplicadas ao banco. Em nosso projeto, esse comando também é executado automaticamente no início do DevContainer, mas é importante conhecê-lo para qualquer ambiente fora dele.

### Debug da validação dos schemas

```ts
let a!: Static<typeof PermissionsSchema>
let b!: Selectable<Permissions>

a = b
```

## Modules

### Session

#### Authentication

Para adicionar a autenticação nas rotas, deve ser colocado dentro das opções das rotas o parâmetro `authentication`. Ele pode receber o valor `true` ou um objeto com os parâmetros `throwUnlessCanAnd` e/ou `throwUnlessCanOr`, que vão aplicar uma validação nas permissões do usuário logado.

O exemplo abaixo demonstra a validação onde o usuário deve ter a permissão de criar outro usuário e, pelo menos, também ter a permissão de ler ou deletar.

```ts
scope.get(
  '/me',
  {
    authentication: {
      throwUnlessCanAnd: [{ action: 'create', subject: 'user' }],
      throwUnlessCanOr: [
        { action: 'read', subject: 'user' },
        { action: 'delete', subject: 'user' },
      ],
    },
  },
  async (req, reply) => {
    return reply.send(req.session.user)
  },
)
```

### Tratamento de erros e códigos HTTP

A API retorna códigos HTTP apropriados para indicar o resultado das requisições:

- `200 OK`: Requisição bem-sucedida.
- `400 Bad Request`: Parâmetros inválidos ou faltando na requisição.
- `401 Unauthorized`: Usuário não autenticado ou token inválido.
- `403 Forbidden`: Usuário autenticado, mas sem permissão para acessar o recurso.
- `404 Not Found`: Recurso não encontrado.
- `500 Internal Server Error`: Erro inesperado no servidor.

### Gerenciamento e renovação de tokens

Os tokens de autenticação têm um tempo de vida limitado e precisam ser renovados periodicamente. Para renovar um token, o usuário deve utilizar a rota de renovação de token fornecendo o token atual.

### Exemplos de diferentes níveis de permissão

O sistema suporta múltiplos níveis de permissão para controlar o acesso dos usuários aos recursos.

#### Permissão de leitura

```ts
scope.get(
  '/resources',
  {
    authentication: {
      throwUnlessCanAnd: [{ action: 'read', subject: 'resource' }],
    },
  },
  async (req, reply) => {
    // Lógica para retornar os recursos
  },
)
```

#### Permissão de criação

```ts
scope.post(
  '/resources',
  {
    authentication: {
      throwUnlessCanAnd: [{ action: 'create', subject: 'resource' }],
    },
  },
  async (req, reply) => {
    // Lógica para criar um novo recurso
  },
)
```

#### Permissão de atualização

```ts
scope.put(
  '/resources/:id',
  {
    authentication: {
      throwUnlessCanAnd: [{ action: 'update', subject: 'resource' }],
    },
  },
  async (req, reply) => {
    // Lógica para atualizar o recurso com o ID especificado
  },
)
```

#### Permissão de exclusão

```ts
scope.delete(
  '/resources/:id',
  {
    authentication: {
      throwUnlessCanAnd: [{ action: 'delete', subject: 'resource' }],
    },
  },
  async (req, reply) => {
    // Lógica para deletar o recurso com o ID especificado
  },
)
```

### Fluxo completo de autenticação

O fluxo de autenticação envolve os seguintes passos:

1. **Login**

   O usuário envia suas credenciais (email e senha) para a rota de login `/identity/login`.

   ```ts
   scope.post('/identity/login', async (req, reply) => {
     const { email, password } = req.body
     // Lógica de autenticação
     const token = await authenticationService.login(email, password)
     return reply.send({ token })
   })
   ```

2. **Recebimento do Token**

   Se as credenciais forem válidas, o servidor retorna um token de autenticação (JWT) que deve ser usado em requisições subsequentes.

3. **Requisições Autenticadas**

   O usuário acessa recursos protegidos fornecendo o token no cabeçalho das requisições:

   ```http
   Authorization: Bearer <token>
   ```

4. **Validação do Token**

   O servidor valida o token em cada requisição. Se o token for inválido ou expirado, retorna `401 Unauthorized`.

## Letta AI Integration

### Visão Geral

A **Letta** é a ferramenta de gerenciamento de LLMs. Ela:

* *Gerencia agentes e memória (`memoryBlocks`).*
  * Cada bloco contém informações predefinidas (label, descrição e valor) que ajudam a IA a manter conhecimento persistente ao longo de conversas. Quando um chat é iniciado, esses blocos são “anexados” ao agente, permitindo que ele utilize esses dados como contexto adicional para gerar respostas mais coerentes e contextualizadas.
* Integra Fontes de Dados (RAG) e Contexto Dinâmico.
* Fornece a comunicação com o serviço externo através da API do Letta.

### Configuração

1. Defina as variáveis de ambiente no seu `.env` ou via `DOTENV_KEY`:

   ```bash
   export LETTA_BASE_URL="http://localhost:8283"
   export OPENAI_API_KEY="sua_openai_api_key"
   ```

2. O serviço `letta` é iniciado pelo Docker-Compose:

   ```yaml
   services:
     letta:
       image: letta/letta:latest
       environment:
         - OPENAI_API_KEY=${OPENAI_API_KEY}
       ports:
         - "8283:8283"
   ```

### Estrutura de Diretórios

```text
src/
└── module/ai
    ├── dao
    │   └── ai-dao.ts            # Acesso aos dados (Chats, Messages, Agents)
    ├── services
    │   ├── ai-service.ts        # Lógica básica de Chat
    │   └── letta-ai-service.ts  # Orquestra chamadas Letta + DAO
    ├── plugin.ts               # Endpoints Fastify (/letta/chat, /letta/sources)
    └── exceptions.ts           # Erros customizados

src/shared/infra/letta
├── config.ts      # Parâmetros do agente (model, embedding, system prompt)
├── constants.ts   # Prompt e memory blocks iniciais
├── index.ts       # Cliente Letta, wrappers de API
└── types.ts       # Tipagens para Chat e MemoryBlocks
```

### Fluxo de Uso

1. **Inicialização**: Ao iniciar a aplicação, o plugin `/letta` cria ou carrega o Agent padrão.
2. **Envio de Mensagem**: Chamadas a `/letta/chat` disparam:

   * `letta.sendMessage(...)` para gerar resposta da AI.
   * `dao.saveChatAndMessages(...)` para persistir no banco.
3. **Gerenciamento de Contexto**:

   * **Memória**: adiciona/destacha `memoryBlocks` ao iniciar chat.
   * **Fontes**: ingestão de arquivos e URLs em `/letta/sources` para RAG.

---

## Adicionando pacotes

Após adicionar um pacote usando pnpm add [nome] é preciso rodar o comando `./.devcontainer/postStartCommand.sh --build api` para instalar novamente as dependências dentro do container.
