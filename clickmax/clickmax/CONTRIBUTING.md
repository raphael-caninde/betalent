# Contribuindo pro ClickMax

## Banco de dados de desenvolvimento

O ClickMax usa PostgreSQL. 

Para desenvolvimento, uma opção é [criar uma conta no Neon](https://neon.tech/).

Depois atualizar o `.env` para utilizá-lo:

```
CLICKMAX_METRICS_DB_HOST=<id>.us-east-2.aws.neon.tech
CLICKMAX_METRICS_DB_USER=user
CLICKMAX_METRICS_DB_PASSWORD=pass
CLICKMAX_LIB_DB_DATABASE=<db>
```

## Padrão para branches no Git

O **fluxo de desenvolvimento** é baseado em [GitFlow](https://www.atlassian.com/br/git/tutorials/comparing-workflows/gitflow-workflow), com as seguintes definições:

- `dev` branch para **desenvolvimento**
- `vX.Y.Z` para releases individuais, [SemVer](https://semver.org/)-based
- `main` branch para production deployment
- `staging` branch para staging deployment
- `owner/feature/desc` para feature branches
- `owner/patch/desc` para hotfixes/patches

Onde `owner` é o desenvolvedor atribuído, mesmo que outros estejam dando suporte.

## Commits

O [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) é o padrão adotado para as mensagens de commit, sendo essencial utilizá-lo nos títulos das solicitações de pull requests (PRs), uma vez que realizamos o squash por padrão.

## Tópicos pendentes

- Requerimentos
- Rodando testes
