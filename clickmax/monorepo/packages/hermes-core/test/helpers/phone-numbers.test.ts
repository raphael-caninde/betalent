import { describe, expect, test } from 'vitest'
import { phoneToE164 } from '../../src/util/phone.js'

const data: Record<string, { msg: string; num: string | null }[]> = {
  'Números brasileiros válidos (com 9)': [
    { msg: 'Ligue para 5528999772770', num: '5528999772770' },
    { msg: 'Número para contato: 55 28 9977-2770', num: '5528999772770' },
    { msg: 'Contato: (55) 28 9977-2770', num: '5528999772770' },
    { msg: 'Telefone: 5528-9977-2770d', num: '5528999772770' },
    { msg: 'Você pode ligar para +55 28 9977 2770', num: '5528999772770' },
    { msg: 'Número: 55 (28) 9977 2770', num: '5528999772770' },
    { msg: 'Entre em contato pelo número (55) 28 9977 2770', num: '5528999772770' },
  ],

  'Números brasileiros válidos (sem 9)': [
    { msg: 'Ligue para 552899772770', num: '5528999772770' },
    { msg: 'Número para contato: 55 28 9977-2770', num: '5528999772770' },
    { msg: 'Contato: (55) 28 9977-2770', num: '5528999772770' },
    { msg: 'Telefone: 5528-9977-2770', num: '5528999772770' },
    { msg: 'Você pode ligar para +55 28 9977 2770', num: '5528999772770' },
    { msg: 'Número: 55 (28) 9977 2770', num: '5528999772770' },
    { msg: 'Entre em contato pelo número (55) 28 9977 2770c', num: '5528999772770' },
  ],

  'Números brasileiros inválidos': [
    { msg: 'Ligue para 55110888888', num: null },
    { msg: 'Número para contato: 55 11 0 8888-8888', num: null },
    { msg: 'Contato: (55) 11 0 8888-8888', num: null },
    { msg: 'Telefone: 5511-0-8888-8888', num: null },
  ],

  'Números estrangeiros válidos': [
    { msg: 'Call me at +1 202 555 0173', num: '12025550173' },
    { msg: 'My number is +1 (202) 555 0173', num: '12025550173' },
    { msg: 'Reach me at +1202 555 0173a', num: '12025550173' },
    { msg: 'Call me at +1-202-555-017', num: '1202555017' },
    { msg: 'Contact: 1 202 555 173', num: '5512902555173' },
  ],

  'Números estrangeiros inválidos': [
    { msg: 'My number is (202) 555-173', num: null },
    { msg: 'Reach me at 202-555-17', num: null },
  ],

  'Números com variações na formatação': [
    { msg: 'Número meio formatado: 55 28 9977 2770', num: '5528999772770' },
    { msg: 'Contato: 55 28 9977 2770', num: '5528999772770' },
    { msg: 'Telefone: 55 (28) 9977 2770', num: '5528999772770' },
    { msg: 'Entre em contato pelo número: +55 28 9977 2770', num: '5528999772770' },
    { msg: 'Ligue para 55 28 9977 2770', num: '5528999772770' },
    { msg: 'Número de telefone: 55 28 9977-2770', num: '5528999772770' },
    { msg: 'Telefone: 55-28-9977-2770', num: '5528999772770' },
    { msg: 'Número: (55) 28 9977-2770', num: '5528999772770' },
  ],
}

describe('phoneToE164()', () => {
  for (const key in data) {
    test(key, () => {
      for (const { msg, num } of data[key]!) {
        expect(phoneToE164(msg), msg).toBe(num)
      }
    })
  }
})
