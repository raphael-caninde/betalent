export type Dictionary = typeof portugueseDictionary

export const portugueseDictionary = {
  common: {
    tryAgain: 'Tentar novamente',
    copyright: 'Copyright © {{year}} - Todos os direitos reservados',
    errors: {
      NOT_FOUND: 'Não encontrado(a).',
      INTERNAL_ERROR: 'Ocorreu um erro interno.',
      DUPLICATED: 'Informações duplicadas.',
      BAD_REQUEST: 'Pedido incorreto.',
      FORBIDDEN: 'Ação proibida.',
      UNAUTHORIZED: 'Não autorizado(a).',
      UNIQUE_CONSTRAINT_FAILED:
        'Verifique as informações inseridas! Algum dos elementos inseridos deve ser único na plataforma.',
      COLUMN_NOT_FOUND: 'Não encontrado(a).',
      NOT_NULL: "Algum elemento não pode ser definido como 'null'.",
      required: 'Verifique as informações! Há campos requeridos que não foram informados.',
    },
  },
  exceeded: {
    pages: 'Você atingiu o limite de criação de páginas',
    close: 'Fechar',
    more: 'Saiba mais',
  },
  $empty: '',
}

export const englishDictionary: Dictionary = {
  common: {
    tryAgain: 'Try Again',
    copyright: 'Copyright © {{year}} - All rights reserved',
    errors: {
      NOT_FOUND: 'Not found',
      INTERNAL_ERROR: 'Internal error',
      DUPLICATED: 'Dulicate information',
      BAD_REQUEST: 'Incorrect request',
      FORBIDDEN: 'Forbidden action.',
      UNAUTHORIZED: 'Unauthorized',
      UNIQUE_CONSTRAINT_FAILED:
        'Check the information entered! Some of the elements entered must be unique on the platform',
      COLUMN_NOT_FOUND: 'Not found',
      NOT_NULL: "Some element cannot be set to 'null'",
      required: 'Check the information! There are required fields that have not been entered',
    },
  },
  exceeded: {
    pages: 'You have reached the limit for creating pages',
    close: 'Close',
    more: 'Learn More',
  },
  $empty: '',
}
