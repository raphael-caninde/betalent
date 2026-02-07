export type Dictionary = typeof portugueseDictionary

export const portugueseDictionary = {
  common: {
    checkoutClickmax: 'Usar checkout clickmax',
    errors: {
      UNIQUE_CONSTRAINT_FAILED:
        'Verifique as informações inseridas! Algum dos elementos inseridos deve ser único na plataforma.',

      NOT_NULL: "Algum elemento não pode ser definido como 'null'.",
      required: 'Verifique as informações! Há campos requeridos que não foram informados.',
    },
    schemas: {
      slug: {
        required: 'A url é obrigatória',
        alreadyExists: 'Essa combinação de url já existe',
        invalid: 'URL inválida',
      },
    },
  },
  saveButtonLabel: 'Salvar',
  publishPageLabel: 'Publicar',
  models: {
    folders: {
      success: {
        uploaded: 'Pasta criada com sucesso!',
        updated: 'Pasta atualizada com sucesso!',
        deleted: 'Pasta removida com sucesso!',
      },
    },
  },
  addProduct: {
    title: 'Cadastre um produto',
    name: 'Nome do produto',
    checkoutUrl: 'Link do checkout externo',
    price: 'Valor',
    submit: 'Cadastrar produto',
    currency: 'Moeda',
    type: 'Tipo',
    typePlaceholder: 'Selecione um tipo',
    paymentForm: {
      title: 'Selecione a forma de pagamento',
      unique: 'Pagamento único',
      signature: 'Assinatura',
    },
    schema: {
      name: {
        required: 'Nome do produto é obrigatório',
      },
      type: {
        required: 'O tipo do produto é obrigatório',
      },
      checkoutUrl: {
        required: 'O link do checkout é obrigatório',
        invalid: 'Link inválido',
      },
      price: {
        required: 'O valor é obrigatório',
        invalid: 'Valor inválido',
      },
      paymentConfig: {
        frequency: {
          label: 'Faça a cobrança',
          placeholder: 'Selecione a frequência de cobrança',
          required: 'O campo da frequência de cobrança é obrigatório',
          monthly: 'Mensal',
          quarterly: 'Trimestral',
          'semi-annually': 'Semestral',
          yearly: 'Anual',
        },
        gracePeriod: {
          label: 'Período de teste gratuito',
          placeholder: 'Selecione o período de teste gratuito',
          required: 'O campo do período de teste gratuito é obrigatório',
          '7': '7 dias',
          '14': '14 dias',
          '30': '30 dias',
          '180': '180 dias',
        },
        trial: 'Oferecer teste gratuito',
      },
    },
  },
  offerTypes: {
    community: 'Comunidade',
    course: 'Curso',
    ebook: 'Ebook',
    event: 'Evento',
    physical: 'Físico',
    other: 'Outro',
    software: 'Software',
    consultancy: 'Consultoria',
    mentorship: 'Mentoria',
  },
  pages: {
    funnelPages: 'Páginas do Funil',
    nonFunnelPages: 'Páginas sem Funil',
  },
  $empty: '',
}

export const englishDictionary: Dictionary = {
  common: {
    checkoutClickmax: 'Use clickmax checkout',
    errors: {
      UNIQUE_CONSTRAINT_FAILED:
        'Check the information entered! Some of the elements entered must be unique on the platform',
      NOT_NULL: "Some element cannot be set to 'null'",
      required: 'Check the information! There are required fields that have not been entered',
    },
    schemas: {
      slug: {
        required: 'URL is required',
        alreadyExists: 'This url combination already exists',
        invalid: 'Invalid URL',
      },
    },
  },
  saveButtonLabel: 'Save',
  publishPageLabel: 'Publish',
  models: {
    folders: {
      success: {
        uploaded: 'Folder was successfully created!',
        updated: 'Folder was successfully updated!',
        deleted: 'Folder was successfully deleted!',
      },
    },
  },
  addProduct: {
    title: 'Add a product',
    name: 'Product name',
    checkoutUrl: 'External checkout link',
    price: 'Price',
    submit: 'Add product',
    currency: 'Currency',
    type: 'Type',
    typePlaceholder: 'Select a type',
    paymentForm: {
      title: 'Select payment form',
      unique: 'Unique payment',
      signature: 'Signature',
    },
    schema: {
      name: {
        required: 'Product name is required',
      },
      type: {
        required: 'Product type is required',
      },
      checkoutUrl: {
        required: 'Checkout link is required',
        invalid: 'Invalid link',
      },
      price: {
        required: 'Price is required',
        invalid: 'Invalid price',
      },
      paymentConfig: {
        frequency: {
          label: 'Make the charge',
          placeholder: 'Select the charge frequency',
          required: 'The billing frequency field is required',
          monthly: 'Monthly',
          quarterly: 'Quarterly',
          'semi-annually': 'SemiAnnually',
          yearly: 'Yearly',
        },
        gracePeriod: {
          label: 'Free trial period',
          placeholder: 'Select the free trial period',
          required: 'The free trial period field is required',
          '7': '7 days',
          '14': '14 days',
          '30': '30 days',
          '180': '180 days',
        },
        trial: 'Offer free trial',
      },
    },
  },
  offerTypes: {
    community: 'Community',
    course: 'Course',
    ebook: 'Ebook',
    event: 'Event',
    physical: 'Physical',
    other: 'Other',
    software: 'Software',
    consultancy: 'Consultancy',
    mentorship: 'Mentorship',
  },
  pages: {
    funnelPages: 'Funnel Pages',
    nonFunnelPages: 'Non-funnel Pages',
  },
  $empty: '',
}
