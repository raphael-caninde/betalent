import OpenAI from 'openai'
import Env from '@ioc:Adonis/Core/Env'
import fs from 'fs'
const openai = new OpenAI({
  apiKey: Env.get('OPEN_API_KEY'),
})

export async function ImportFile(file: string) {
  const stream = fs.createReadStream(file)

  const fileUploaded = await openai.files.create({
    file: stream,
    purpose: 'assistants',
  })

  return fileUploaded.id
}

export async function CreateThread({
  title,
  prompt,
  quantity,
  fileId,
}: {
  title?: string
  prompt?: string
  quantity?: number
  fileId: string
}) {
  const thread = await openai.beta.threads.create({
    messages: [
      {
        role: 'user',
        content: `Padrão de titulo das questões: ${
          title ? title : '[Art. {artigo}, {lei}] {banca} {ano} - {cargo} ({instituicao})'
        } substitua {artigo} por número do artigo, {lei} pela lei abreviada da questão, {banca} pela banca a qual pertence a sessão,
      {ano} pelo ano da prova/lei, {cargo} pelo cargo ao qual se refere a prova/lei, {instituicao} pela instituição que ministra a prova/lei. Caso não exista nenhuma das seguintes informações: banca, ano, cargo e ano, substitua todos por Decorando a lei seca.`,
      },
      {
        role: 'user',
        content:
          'Todas as questões devem possuir um titulo seguindo o padrão informado, um enunciado, uma explicação e a resposta em formato boolean.',
      },
      {
        role: 'user',
        content:
          'Todos os nomes de propriedades do json gerado devem ser em inglês, no seguinte formato: {title, question, answer, explanation}',
      },
      {
        role: 'user',
        content: `Lembre-se também de utilizar html para colorir todo o texto texto da explicação das questões, #009966 para quando a resposta for verdadeira e #FF0000 para quando a resposta for falsa.
          A cor fica dentro da tag que contém todo o conteúdo <span> dentro da tag <p>.
          Em respostas falsas, deve ser colorido apenas o texto que indica o que está errado na questão.
          `,
      },
      {
        role: 'user',
        content:
          "Toda explicação inicia com 'Gabarito: Verdadeiro ou Falso' nas devidas cores coloque uma quebra de linha após isso.",
      },
      {
        role: 'user',
        content: prompt || 'Não deve ser retornado nenhum texto adicional',
      },
      {
        role: 'user',
        content: `Leia todo o pdf disponibizado antes de criar as questões, Crie ${quantity} questões baseadas no PDF enviado no padrão obtido a partir do seu contexto.
          Sempre insira um titulo para questão seguindo os padrões.
          Lembre-se de destacar os pontos importantes da explicação com negrito e sublinhado. Caso necessário utiliza a internet para pesquisar sobre o assunto.
          Me retorne apenas o texto json sem nenhum texto adicional.`,
        attachments: [
          {
            // eslint-disable-next-line camelcase
            file_id: fileId,
            tools: [{ type: 'code_interpreter' }],
          },
        ],
      },
    ],
  })
  return thread.id
}

export async function GenerateQuestions(threadId: string) {
  await openai.beta.threads.runs.createAndPoll(threadId, {
    // eslint-disable-next-line camelcase
    assistant_id: Env.get('QUESTION_GENERATOR_ASSISTANT'),
  })
  const response = await openai.beta.threads.messages.list(threadId)
  const message = await openai.beta.threads.messages.retrieve(threadId, response.data[0].id)
  const content = message.content[0] as unknown as { type: string; text: { value: string } }

  const regex = /```json\s*(\{.*?\}|\[.*?\])\s*```/s
  console.log(content.text.value, content.text.value.match(regex))
  if (content.text.value.match(regex)) {
    console.log('passou')
    const match = content.text.value.match(regex)![1]
    return JSON.parse(match.replace(/```json|```/gm, ''))
  }
  return []
}
