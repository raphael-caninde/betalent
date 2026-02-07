# Technical Debt

- Todos os packages internos devem estar em `lib/`
  - O folder `/api` precisa ser movido para `lib/api`
    - Ou `web/services`, caso optemos por deploy standalone
  - O folder `/cnf` precisar ser movido para `lib/config`

- **Pacotes em `web/` devem ser "type": "private"**
  - Deployment deles sempre vai ser via Git
  - A exceção é `web/user`, que precisa ser um pacote por `/gui` precisar dele
    - _This makes me unhappy_

- **Pacotes pesados precisam ter seu próprio repositório**
  - O pacote `ext/editor` precisa virar o repo `clickmax-editor`

