import { TURING_PROMPT_SYSTEM } from './constants.js'

export const chatAgentConfig = {
  model: 'openai/gpt-4o-mini',
  embedding: 'openai/text-embedding-3-large',
  system: TURING_PROMPT_SYSTEM,
  includeBaseTools: true,
  messageBufferAutoclear: true,
  temperature: 0.2,
}
