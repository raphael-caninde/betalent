import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import OpenAI from 'openai'
import { t } from 'try'
import { Env } from '../util/environment.js'
import { assertType } from '../util/types.js'
import type { TextGenerateInputSchema } from './models.js'

export class AiIntegrationService {
  private openai: OpenAI

  private DEFAULT_SYSTEM_PROMPT =
    'Você é um expert em marketing digital e vendas. Seu trabalho é gerar textos para vendas ou sugerir melhorias para textos já existentes.'

  constructor(private log?: FastifyBaseLogger) {
    this.openai = new OpenAI({
      organization: Env.CLICKMAX_OPENAI_ORGANIZATION_ID,
      apiKey: Env.CLICKMAX_OPENAI_API_KEY,
    })
  }

  async textGenerator({ input, lang, changeType }: TextGenerateInputSchema) {
    const prompt = {
      improve: {
        role: 'user',
        content: `Aja como um coywriter experiente em marketing digital e reescreva o texto: ${input}, para aumentar as chances da pessoa se interessar pelo produto. Me retorne apenas o novo texto, por favor`,
      },
      persuasive: {
        role: 'user',
        content: `Torne o texto: ${input}, mais persuasivo. Me retorne apenas o novo texto, por favor`,
      },
      reduce: {
        role: 'user',
        content: `Faça ajustes para encurtar este texto: ${input}. Me retorne apenas o novo texto, por favor`,
      },
      expand: {
        role: 'user',
        content: `Faça ajustes para aumentar o número de palavras deste texto: ${input}. Me retorne apenas o novo texto, por favor`,
      },
      correct: {
        role: 'user',
        content: `Procure por erros ortográficos neste texto: ${input}, se houver algum, faça as correções necessárias. Me retorne apenas o novo texto, por favor`,
      },
      translate: {
        role: 'user',
        content: `Traduza o texto: ${input}, para o ${lang}. Me retorne apenas o novo texto, por favor`,
      },
    } as const

    // caso nao tenha o changeType,
    // ele vai gerar um texto com prompt padrao
    if (!changeType) {
      return await this.generateCompletations({
        user: `Faça um pequeno parágrafo de texto para mim sobre: ${input}`,
      })
    }

    switch (changeType) {
      case 'translatePage':
      case 'changeNichePage':
      case 'correctPage': {
        const chunks = this.splitIntoChunks(input)

        const responses = await Promise.all(
          chunks.map((chunk) => {
            const pagePrompts = {
              translatePage: {
                role: 'user',
                content: `Retorne um Json com a chave content. Traduza o html: ${chunk}, para o ${lang}. Altere somente o conteúdo do html, mantendo as tags html e seus atributos. Me retorne apenas o novo html, por favor`,
              },
              changeNichePage: {
                role: 'user',
                content: `Retorne um Json com a chave content. Transforme o conteúdo do HTML fornecido: ${chunk}, para se alinhar perfeitamente ao nicho de ${lang}. Mantenha a estrutura e os atributos das tags HTML inalterados, mas adapte o texto de maneira envolvente e específica para capturar o interesse do público do novo nicho. Me retorne apenas o novo html, por favor sem nenhum comentário. não modifique o HTML apenas o texto.`,
              },
              correctPage: {
                role: 'user',
                content: `Retorne um Json com a chave content. Procure por erros ortográficos no seguinte HTML: ${chunk}. Se houver erros, corrija apenas o conteúdo textual, mantendo as tags e seus atributos inalterados. Retorne o HTML corrigido. Caso não haja erros, retorne o HTML original.`,
              },
            } as const

            return this.generateCompletations(
              {
                user: pagePrompts[changeType].content,
              },
              { type: 'json_object' },
            ).then((raw) => JSON.parse(raw).content)
          }),
        )
        return responses.map((d) => d).join('')
      }

      case 'translate':
      case 'correct':
      case 'expand':
      case 'reduce':
      case 'persuasive':
      case 'improve': {
        return await this.generateCompletations({
          user: prompt[changeType].content,
        })
      }
      default: {
        assertType<typeof changeType, never>(true)
        throw httpErrors.badRequest('Tipo de mudança inválido')
      }
    }
  }

  private async generateCompletations(
    prompt: {
      system?: string
      user: string
    },
    responseFormat?: { type: 'json_object' },
  ) {
    const [ok, error, completion] = await t(
      this.openai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: prompt.system || this.DEFAULT_SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: prompt.user,
          },
        ],
        model: 'gpt-4o-mini',
        max_tokens: 15000,
        temperature: 0.6,
        response_format: responseFormat,
      }),
    )

    if (!ok || !completion.choices[0]?.message.content) {
      this.log?.error(error, 'Erro ao processar o prompt')
      throw httpErrors.internalServerError('Erro ao processar o prompt')
    }

    return completion.choices[0].message.content
  }

  // TODO remover o regex para o split
  private splitIntoChunks(text: string, chunkSize = 15000) {
    const chunks: string[] = []
    let currentChunk = ''
    let depth = 0

    const parts = text.split(/(?=<)|(?<=>)/)

    for (const part of parts) {
      const openingTags = part.match(/<[^/!][^>]*>/g)
      const closingTags = part.match(/<\/[^>]+>/g)

      if (openingTags) {
        depth += openingTags.length
      }

      if (closingTags) {
        depth -= closingTags.length
      }

      if (currentChunk.length + part.length > chunkSize && depth === 0) {
        chunks.push(currentChunk.trim())
        currentChunk = part
      } else {
        currentChunk += part
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim())
    }

    return chunks
  }
}
