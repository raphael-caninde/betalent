export type Dictionary = typeof portugueseDictionary

export const portugueseDictionary = {
  dashboard: {
    title: 'Minhas Compras',
    filters: {
      search: {
        placeholder: 'Buscar Produto',
      },
      order: {
        options: {
          asc: 'Mais Recente',
          desc: 'Mais Antigo',
        },
      },
      categories: {
        placeholder: 'Todos os Produtos',
        options: {
          link: 'Link',
          file: 'Arquivo',
          event: 'Evento',
          email: 'E-mail',
          membership: 'Área de Membros',
        },
      },
    },
    card: {
      types: {
        community: 'COMUNIDADE',
        course: 'CURSO ONLINE',
        ebook: 'E-BOOK',
        event: 'EVENTO',
        physical: 'PRODUTO FÍSICO',
        other: 'OUTROS',
        services: 'SERVIÇOS',
        software: 'SOFTWARE',
        consultancy: 'CONSULTORIA',
        mentorship: 'MENTORIA',
      },
    },
    buttonCard: 'Ver Detalhes',
  },
  productDetails: {
    buttonBack: 'Voltar',
    buttonDownload: 'Baixar',
    buttonAccess: 'Acessar',
    supportMessage: '* Em caso de dúvida, entre em contato com o produtor pelo email',
    deliverable: {
      title: 'Seu produto inclui:',
      types: {
        link: 'Link',
        file: 'Arquivo',
        event: 'Evento',
        membership: 'Área de Membros',
      },
      cardCalendar: {
        buttonAddCalendar: 'Adicionar ao Calendário',
        eventDateFormatted: '{{day}} de {{month}}, de {{startTime}} às {{endTime}}',
        details: {
          eventDate: 'Data do Evento:',
          url: 'URL de Transmissão:',
        },
      },
    },
    transaction: {
      title: 'Informações sobre a sua compra',
      subtitle: 'Abaixo você encontra todas as transações realizadas neste produto.',
      details: {
        transactionCode: 'Código da Transação:',
        productName: 'Nome do Produto:',
        seller: 'Produtor:',
        email: 'Email de Suporte:',
        value: 'Valor:',
        purchaseData: 'Data de Compra:',
        paymentDate: 'Data do Pagamento:',
        refundDeadline: 'Prazo para reembolso:',
      },
    },
  },
}

export const englishDictionary: Dictionary = {
  dashboard: {
    title: 'My Purchases',
    filters: {
      search: {
        placeholder: 'Search Product',
      },
      order: {
        options: {
          asc: 'Most Recent',
          desc: 'Oldest',
        },
      },
      categories: {
        placeholder: 'All Products',
        options: {
          link: 'Link',
          file: 'File',
          event: 'Event',
          email: 'Email',
          membership: 'Members Area',
        },
      },
    },
    card: {
      types: {
        community: 'COMMUNITY',
        course: 'ONLINE COURSE',
        ebook: 'E-BOOK',
        event: 'EVENT',
        physical: 'PHYSICAL PRODUCT',
        other: 'OTHERS',
        services: 'SERVICES',
        software: 'SOFTWARE',
        consultancy: 'CONSULTING',
        mentorship: 'MENTORSHIP',
      },
    },
    buttonCard: 'View Details',
  },
  productDetails: {
    buttonBack: 'Back',
    buttonDownload: 'Download',
    buttonAccess: 'Access',
    supportMessage: '* If you have any questions, contact the producer via email',
    deliverable: {
      title: 'Your product includes:',
      types: {
        link: 'Link',
        file: 'File',
        event: 'Event',
        membership: 'Members Area',
      },
      cardCalendar: {
        buttonAddCalendar: 'Add to Calendar',
        eventDateFormatted: '{{day}} {{month}}, from {{startTime}} to {{endTime}}',
        details: {
          eventDate: 'Event Date:',
          url: 'Streaming URL:',
        },
      },
    },
    transaction: {
      title: 'Information about your purchase',
      subtitle: 'Below you can find all transactions made for this product.',
      details: {
        transactionCode: 'Transaction Code:',
        productName: 'Product Name:',
        seller: 'Producer:',
        email: 'Support Email:',
        value: 'Amount:',
        purchaseData: 'Purchase Date:',
        paymentDate: 'Payment Date:',
        refundDeadline: 'Refund Deadline:',
      },
    },
  },
}
