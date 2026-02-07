import { LinearClient } from '@linear/sdk'
import { danger, fail, markdown, schedule, warn } from 'danger'

export default function () {
  // blocks bot PRs
  if (danger.github.pr.user.type === 'Bot') {
    return
  }

  markdown('Você pode abrir e fechar o PR para que as verificações sejam reexecutadas.')

  schedule(
    Promise.all([
      autoAssignPr(),
      checkPrDescription(),
      checkBranchName(),
      checkLinearCard(),
      fixPrName(),
    ]),
  )
}

async function fixPrName() {
  const regex = /^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(?:\(.*\))?:\s*/im
  const match = danger.github.pr.title.match(regex)

  // Remove os prefixos de PRs
  if (match) {
    let withoutPrefix = danger.github.pr.title.slice(match[0].length)
    withoutPrefix = withoutPrefix[0].toUpperCase() + withoutPrefix.slice(1)

    await danger.github.api.pulls.update({
      pull_number: danger.github.pr.number,
      owner: danger.github.pr.head.repo.owner.login,
      repo: danger.github.pr.head.repo.name,
      title: withoutPrefix.trim(),
    })
  }
}

async function autoAssignPr() {
  // Allows for someone else to assign it
  if (!danger.github.pr.assignees.length) {
    await danger.github.api.issues.addAssignees({
      issue_number: danger.github.pr.number,
      owner: danger.github.pr.head.repo.owner.login,
      repo: danger.github.pr.head.repo.name,
      assignees: [danger.github.pr.user.login],
    })
  }
}

async function checkBranchName() {
  const expected = `${danger.github.pr.user.login}/`

  if (!danger.github.pr.head.ref.toLowerCase().startsWith(expected.toLowerCase())) {
    fail(
      `O nome da branch precisa começar com ${expected}. Exemplo: \`${expected}change-button-color\``,
    )
  }
}

async function checkLinearCard() {
  const match = danger.github.pr.title.match(/([A-Z0-9]+-\d+)\s*$/)

  const cardId = match?.[1]

  if (!cardId) {
    warn('Adicione o card do Linear no título do PR. Exemplo: `Adiciona botão de login CXD-1`')
    return
  }

  if (!process.env.LINEAR_PERSONAL_API_KEY) {
    fail('Não foi possível verificar o card no Linear: LINEAR_PERSONAL_API_KEY não definida.')
    return
  }

  const linearClient = new LinearClient({ apiKey: process.env.LINEAR_PERSONAL_API_KEY })

  try {
    await linearClient.issue(cardId)
  } catch (_error) {
    fail(`Card ${cardId} não encontrado no Linear. Verifique se o ID está correto.`)

    await danger.github.api.pulls.update({
      pull_number: danger.github.pr.number,
      owner: danger.github.pr.head.repo.owner.login,
      repo: danger.github.pr.head.repo.name,

      // without the card id
      title: danger.github.pr.title.slice(0, match.index).trim(),
    })
  }
}

async function checkPrDescription() {
  if (!danger.github.pr.body.trim()) {
    warn('Por favor, adicione uma descrição ao PR.')
  }
}
