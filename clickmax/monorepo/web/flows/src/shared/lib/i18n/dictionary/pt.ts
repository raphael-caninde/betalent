export type Dictionary = typeof portugueseDictionary

/**
 * `'_one'`, `'_other'`, etc are for plural rules (messages with `count` variables for plural rules)
 *
 * `'_Trans'` are for messages that include `<JSX />` elements and **MUST** be used with `"react-i18next"` `<Trans />` component
 */

export const portugueseDictionary = {
  common: {
    errors: {
      OOPS: 'Oops',
      INTERNAL_ERROR: 'Ocorreu um erro interno.',
      NOT_FOUND: 'Não encontrado(a).',
      23505: 'Você já possui este token de API cadastrado.',
      invalidAutomation: 'Automação inválida',
      invalidOperation: 'Operação inválida.',
      // #region clickmax-flows/api
      'Flow has no steps': {
        title: '$t(common.errors.invalidAutomation)',
        description: 'Não é possível ativar uma automação sem etapas.',
      },
      'Either flowId or shareId must be provided for getFlowById': {
        title: '$t(common.errors.invalidAutomation)',
        description: 'A automação que você está procurando não existe.',
      },
      'Cannot share imported flows': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Não é possível compartilhar uma automação importada.',
      },
      'Flow is already owned by you': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Não é possível importar sua própria automação.',
      },
      'Could not find Flow with the given criteria': 'Não foi possível encontrar esta automação.',
      'Flow cannot be templated': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Não é possível transformar esta automação em um template.',
      },
      'Flow is already a template': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Esta automação já é um template.',
      },
      'Flow cannot be descheduled': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Não é possível cancelar a execução desta automação.',
      },
      'Flow must be in draft mode to be activated': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Automação deve estar em rascunho, agendada ou fechada para ser ativada.',
      },
      'Flow must be in active mode to be closed': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Automação deve estar ativa para ser fechada.',
      },
      'Flow must be in active mode to be archived': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Automação deve estar ativa ou fechada para ser arquivada.',
      },
      'Cannot edit an active flow': {
        title: '$t(common.errors.invalidOperation)',
        description:
          'Não é possível fazer alterações nesta automação. Crie uma cópia para fazer alterações.',
      },
      'Flow start step must be a trigger': 'Primeira etapa da automação deve ser um trigger.',
      'Flow start step input must have a listId':
        'Selecione uma lista de contatos para a primeira etapa da automação.',
      'No leads found in list': 'Nenhum contato encontrado na lista.',
      // #endregion clickmax-flows/api
      // #region clickmax-hermes/api
      // WhatsApp
      'Phone is already connected': 'Este número de celular já está conectado.',
      'No idle instance available, try waiting a few seconds':
        'Sem instâncias disponíveis no momento, aguarde alguns segundos e tente novamente.',
      'Instance has pending messages': 'Instância possui mensagens pendentes.',
      'Failed to set webhook': 'Não foi possível se conectar ao webhook.',
      // Telegram
      'Invalid token': 'Token de api inválido.',
      // #endregion clickmax-hermes/api
    },
    tryAgain: 'Tentar novamente',
    copyright: 'Copyright © {{year}} - Todos os direitos reservados',
    goBack: 'Voltar',
    commingSoon: 'Em breve',
    timeUnit: {
      short: {
        seconds: 's',
        minutes: 'min',
        hours: 'h',
        days: 'd',
      },
      long: {
        seconds_one: 'segundo',
        minutes_one: 'minuto',
        hours_one: 'hora',
        days_one: 'dia',
        seconds_other: 'segundos',
        minutes_other: 'minutos',
        hours_other: 'horas',
        days_other: 'dias',
      },
    },
    actions: {
      edit: 'Editar',
      save: 'Salvar',
      clear: 'Limpar',
      connect: 'Conectar',
    },
  },
  nodes: {
    next: 'Próximo',
    invoke: {
      title: 'Conectar Automação',
      emptyState: 'Conectar outra automação',
    },
    delay: {
      title: 'Temporizador',
      content_Trans: 'Espere <strong>{{duration}}</strong><br/>e avance para o próximo passo',
      emptyState: 'Definir tempo',
    },
    action: {
      title: 'Ação',
      emptyState: 'Adicione uma ação',
      steps: {
        tag: { addTag: 'Adicionar etiquetas', removeTag: 'Remover etiquetas' },
      },
    },
    trigger: {
      firstStep: 'Escolha o primeiro passo',
      title: 'Quando...',
      emptyState: 'Adicione um trigger',
      event: {
        crm: {
          tag: {
            lead: {
              apply: { v1: 'Etiqueta aplicada' },
              remove: { v1: 'Etiqueta removida' },
            },
          },
          lead: {
            created: { v1: 'Contato criado' },
            captured: { v1: 'Contato captado' },
            funnel: 'Funil',
            page: 'Página',
          },
        },
        overdue: { boleto: { v1: 'Boleto vencido' } },
        pix: { expired: { v1: 'Pix expirado' } },
        cart: { abandonment: { v1: 'Carrinho de compras abandonado' } },
        trial: { expired: { v1: 'Trial expirado' } },
        card: { refused: { v1: 'Cartão de Crédito Recusado' } },
        checkout: {
          page: { access: { v1: 'Página de pagamentos acessada' } },
          subscription: {
            created: { v1: 'Assinatura criada' },
            canceled: { v1: 'Assinatura cancelada' },
            card: {
              changed: { v1: 'Cartão de crédito de assinatura alterado' },
            },
          },
          transaction: {
            created: { v1: 'Transação criada' },
            paid: { v1: 'Transação paga' },
          },
          boleto: { generated: { v1: 'Boleto gerado' } },
          pix: { generated: { v1: 'Pix gerado' } },
          chargeback: {
            requested: { v1: 'Cancelamento de compra solicitado' },
          },
          refund: { requested: { v1: 'Reembolso solicidado' } },
          transactionType: {
            pix: 'Pix',
            boleto: 'Boleto',
            credit: 'Cartão de crédito',
          },
          attempt: { v1: 'Tentativa de Pagamento' },
        },
        empty: 'Evento',
      },
      channel: {
        telegram: {
          linkTelegramTrigger: 'Usuário clicar em link de referência',
          linkTelegram: 'Link Telegram',
        },
        whatsapp: {
          messageWhatsappTrigger: 'Ao enviar a primeira mensagem',
          linkWhatsapp: 'Link Whatsapp',
        },
      },
      broadcast: {
        manual: { title: 'Iniciar Manualmente' },
        scheduled: { title: 'Início agendado' },
      },
    },
    conditional: {
      title: 'Condicional',
      emptyState: 'Criar condicional',
      AND: 'e',
      OR: 'ou',
      target: { true: 'Se sim...', false: 'Se não...' },
      tagApplied: {
        content: 'é [{{value}}]',
        placeholder: 'Selecione uma etiqueta',
      },
      belongsToList: {
        content: 'é [{{value}}]',
        placeholder: 'Selecione uma lista',
      },
      matchLeadAttribute: {
        attributeContent: 'Atributo [{{value}}]',
        attributePlaceholder: 'Selecione um atributo',
        valueContent: 'Valor [{{value}}]',
        valuePlaceholder: 'Valor',
      },
      matchOffer: {
        content: 'é [{{value}}]',
        placeholder: 'Selecione um produto',
      },
      matchReply: {
        content: 'é [{{value}}]',
        placeholder: 'Selecione uma ação',
      },
      matchStateVariable: {
        content: 'é [{{value}}]',
        placeholder: 'Selecione uma ação',
      },
      pageVisited: {
        content: 'é [{{value}}]',
        placeholder: 'Selecione uma página',
      },
    },
    sequence: {
      emptyState: 'Adicione uma mensagem',
      message: {
        image: { emptyState: 'Selecione uma imagem' },
        audio: { emptyState: 'Selecione um áudio' },
        video: { emptyState: 'Selecione um vídeo' },
        file: { emptyState: 'Selecione um arquivo' },
        text: { emptyState: '' },
        delay: { content: 'Digitando...' },
        collect: {
          waitingForAnswer: 'Esperando resposta do contato',
          timeout_Trans: 'Se o contato não respondeu em até <strong>{{value}}</strong>',
          invalidAnswer: 'Se o contato não respondeu corretamente',
        },
      },
    },
    email: {
      title: 'Enviar e-mail',
      emptyState: 'Adicione uma mensagem',
      contents: {
        sender: 'Enviar de:',
        senderDisplay: 'domínio <{{sender}}>',
        subject: 'Assunto:',
        emptyState: 'Editar conteúdo de e-mail',
      },
    },
  },
  header: {
    flowModes: {
      active: 'ATIVO',
      draft: 'RASCUNHO',
      closed: 'FECHADO',
      archived: 'ARQUIVADO',
      scheduled: 'AGENDADO',
      template: 'TEMPLATE',
      shared: null,
    },
    actions: {
      saveDraft: 'Salvar Rascunho',
      publish: 'Publicar',
      activate: 'Ativar',
      saveChanges: 'Salvar Alterações',
      clone: 'Duplicar',
      menu: {
        activate: 'Ativar',
        archive: 'Arquivar',
        close: 'Fechar',
      },
    },
  },
  listFlowsTable: {
    badge: {
      draft: 'rascunho',
      active: 'ATIVO',
      template: 'template',
      scheduled: 'agendado',
      closed: 'fechado',
      archived: 'arquivado',
    },
    button: {
      title: 'Selecionar',
    },
  },
  validation: {
    popover: { title: 'Erros Detectados' },
    messages: {
      unexpectedError:
        'Erro inesperado na etapa. Se o problema persistir tente recarregar a página.',
      email: {
        empty: 'Configure a etapa de e-mail',
        requiredSubject: 'Assunto do e-mail é obrigatório.',
        requiredContent: 'Conteúdo do e-mail é obrigatório.',
        requiredSender: 'Remetente do e-mail é obrigatório.',
      },
      message: {
        textRequired: 'Insira o conteúdo da mensagem.',
        fileRequired: 'Selecione o arquivo para a mensagem.',
        imageRequired: 'Selecione a imagem para a mensagem.',
        audioRequired: 'Selecione o áudio para a mensagem.',
        videoRequired: 'Selecione o vídeo para a mensagem.',
        delayNotConfigured: 'Configure o tempo de espera da mensagem.',
      },
      telegram: {
        requiredBot: 'Configure o bot telegram.',
      },
      whatsapp: {
        requiredNumber: 'Configure o número do whatsapp.',
        invalidNumber:
          'Seu número foi desconectado. Selecione um número válido para ativar a automação.',
      },
      action: {
        empty: 'Configure a etapa de ação.',
        tag: { empty: 'Selecione a etiqueta.' },
      },
      trigger: {
        empty: 'Configure o primeiro passo.',
        event: {
          requiredEventDetails: 'Configure os detalhes do evento.',
          checkout: {
            requiredProduct: 'Selecione um produto.',
            requiredOffer: 'Selecione uma oferta.',
          },
        },
        broadcast: {
          setupStart: 'Configure o início da automação.',
          invalidDate: 'Selecione uma data válida para o início.',
          requiredList: 'Selecione uma lista de contatos.',
        },
      },
      connection: { missingPreviousStep: 'Etapa está desconectada.' },
      sequence: { empty: 'Configure a etapa de mensagem.' },
      conditional: {
        empty: 'Configure a etapa de condicional.',
        requiredTag: 'Nome da etiqueta é obrigatório.',
        requiredContactList: 'Lista de leads é obrigatória.',
        requiredLeadAttribute: 'Configure o atributo de lead.',
      },
      invoke: {},
      collect: {},
      delay: { notConfigured: 'Configure a etapa de tempo de espera.' },
    },
  },
  workflowFeatures: {
    nextStepButton: {
      nextStep: 'Próximo passo',
      emptyState: 'Escolha uma ação',
      actionMap: {
        action: 'Executar uma ação',
        conditional: 'Condicional',
        sequence: 'Mensagem',
        send_message: 'E-mail',
        invoke: 'Conectar outra automação',
        delay: 'Temporizador',
        default: 'Proximo passo',
      },
    },
    addNewNode: {
      sequence: 'Enviar mensagens',
      send_message: 'Enviar e-mail',
      action: 'Executar uma ação',
      delay: 'Criar tempo de espera',
      conditional: 'Condicional',
    },
    archiveFlowModal: {
      title: 'Tem certeza que deseja arquivar esta sequência de mensagens?',
      description:
        'Esta sequência será desativada e não poderá ser alterada ou reativada. Esta ação é irreversível.',
      label_Trans: 'Digite <Display>"{{display}}"</Display> para confirmar:',
      placeholder: 'Nome-da-sequência-de-mensagens',
      cancel: 'Cancelar',
      archive: 'Arquivar',
    },
    closeFlowModal: {
      title: 'Tem certeza que deseja fechar esta sequência de mensagens?',
      description1:
        'Novas instâncias dessa sequência não serão criadas e não será possível editá-la.',
      description2:
        'A sequência poderá ser reativada e instâncias existentes desta sequência permanecerão ativas',
      label_Trans: 'Digite <Display>"{{display}}"</Display> para confirmar:',
      placeholder: 'Nome-da-sequência-de-mensagens',
      cancel: 'Cancelar',
      close: 'Fechar',
    },
    settingsModal: {
      whatsappSettings: {
        label: 'Selecione um número existente',
        registerNewNumber: 'Cadastrar novo número',
        addNewNumber: 'adicionar novo número',
      },
    },
    setupTrigger: {
      type: {
        title: 'Inicie uma automação quando...',
        channel: {
          title: 'Usuário interagir com um canal',
          description:
            'Ative automações quando os usuários interagirem com seus canais de comunicação como Telegram e e-mail ',
        },
        event: {
          title: 'Acontecer um evento',
          description:
            'Dispare automações baseadas em eventos como visitas a páginas ou compras de produtos',
        },
        list: {
          title: 'Selecionar uma lista',
          description: 'Comece suas automações conectando listas de leads de forma manual',
        },
      },
      channel: {
        title: 'Selecione o canal',
        telegram: {
          connectBotDrawer: {
            connectOrSelectExistingBot: 'Conecte ou selecione um robô existente',
            registerNewBot: 'Cadastrar novo robô',
            apiTokeLabel: 'Digite o token da API do seu robô',
            apiTokenPlaceholder: 'Digite o token',
            connectBot: 'Conectar conta',
            connectBotHelper: 'Como conectar um robô do telegram',
          },
          helperModal: {
            title: 'Como conectar um robô do Telegram',
            newBot: {
              title: 'Para criar um novo robô:',
              description1: 'Vá para Telegram e encontre @BotFather usando a barra de pesquisa.',
              description2_Trans:
                'Escreva <strong>/start</strong> e o robô fornecerá uma lista dos comandos disponíveis',
              description3:
                'Use o comando /newbot e siga as instruções fornecidas para criar um novo robô',
              description4:
                'O BotFather enviará uma mensagem de texto quando seu robô for criado. Você receberá um link para seu robô e um token de API',
              description5: 'Copie esse token e digite-o no campo correspondente na tela anterior',
              description6:
                'Agora todas as mensagens enviadas do Clickmax para seus leads serão exibidas na seção de mensagens',
            },
            connectBot: {
              title: 'Caso já tenha um robô:',
              description1_Trans:
                'Escreva o comando <strong>/mybots</strong> no <strong>@BotFather</strong>',
              description2: 'Escolha o robô que deseja conectar',
              description3: 'Clique em API Token',
              description4: 'Copie o token e digite ele no campo correspondente na página anterior',
            },
          },
          linkDrawer: {
            title: 'O link for acessado...',
            subtitle: 'A automação inicia quando a pessoa abrir o link abaixo no telegram',
            editBotButton: 'Editar robô do telegram',
          },
          selectTriggerDrawer: {
            edit: 'Editar',
            title: 'Inicie uma automação quando o usuário interagir com um canal',
            clickLinkTrigger: 'Usuário clicar em um link de referência',
          },
        },
        whatsapp: {
          newNumberModal: {
            title: 'Adicionar novo número',
            qrcodeAlt: 'Conectar QRCode Whatsapp',
            newQrcodeButton: 'Gerar novo QR code',
            networkError: 'Conexão perdida, tente novamente mais tarde.',
            titleNewNumber: 'WhatsApp sincronizado',
            userAlert:
              'Atenção: Antes de começar, certifique-se que o dispositivo e aplicativo não possuem atualizações pendentes.',
            lostChatAlert: 'Escaneie o QR code com o número a seguir: {{number}}.',
            descriptionNewNumber: 'Novo número adicionado com sucesso.',
            instructions: {
              title: 'Escaneie o QR code',
              description1: 'Abra o Whatsapp no celular.',
              description2: 'Acesse configurações.',
              description3: 'Clique em Dispositivos conectados e selecione Conectar Dispositivos.',
              description4: 'Aponte a câmera do celular para o QR code.',
              description5: 'Aguarde a conexão. Esta janela atualizará automaticamente.',
            },
          },
          newNumberModalError: {
            title: 'Detectamos que você ainda não possui pacote de Whatsapp',
            description:
              'Detectamos que você ainda não possui um pacote de WhatsApp. Para usar essa funcionalidade, clique abaixo e compre a sua máquina dedicada.',
            button: 'Compre a sua máquina dedicada',
          },
          newNumberModalBusiness: {
            title: 'Parabéns pela sua assinatura Business',
            description:
              'Seu plano exclusivo vem com uma máquina de WhatsApp dedicada para turbinar suas mensagens.',
            button: 'Ativar meu pacote',
            Toast: {
              Success: {
                title: 'Sucesso ao ativar pacote',
                description: '',
              },
              Error: {
                title: 'Erro ao ativar pacote',
                description: '',
              },
            },
          },
          linkDrawer: {
            goBack: 'VOLTAR',
            title: 'Primeira mensagem enviada...',
            subtitle1: 'Sua URL do WhatsApp',
            subtitle2:
              'A automação inicia quando a pessoa adicionar o contato e mandar uma mensagem',
            updateUrl: 'Atualize a URL',
            editWhatsappNumber: 'Editar número do whatsapp',
            enableCustomMessage:
              'Habilitar mensagem que virá preenchida no campo de texto do WhatsApp',
            enableCustomMessagSwitch: 'Executar mensagem que virá preenchida',
            customMessagePlaceholder: 'Defina uma mensagem padrão',
            previewSummary: 'Como o contato verá esta mensagem',
            previewDetails: 'É a mensagem que virá preenchida no campo de texto do WhatsApp.',
            previewAlt: 'Imagem exemplo de envio de mensagem',
            messageUpdatedNotification: 'Nova URL salva com sucesso!',
          },
          selectTriggerDrawer: {
            edit: 'Editar',
            title: 'Inicie uma automação quando o usuário interagir com um canal',
            messageSentTrigger: 'Ao enviar a primeira mensagem',
          },
        },
      },
      event: {
        selectEvent: {
          title: 'Selecione o evento',
          label: 'Defina o evento para iniciar a automação',
          placeholder: 'Selecionar',
          detailsTitle: 'Detalhes do evento',
        },
        tagEvents: { label: 'Etiqueta' },
        leadEvents: { funnelLabel: 'Funil', pageLabel: 'Página' },
        checkoutEvents: {
          transactionTypeLabel: 'Forma de pagamento',
          productLabel: 'Produto',
          productLink_Trans: 'Selecione ou <Link>registre um produto</Link>',
          offerLabel: 'Selecione uma oferta do produto',
          offerLink_Trans: 'Selecione ou <Link>crie uma nova oferta</Link>',
        },
        categories: {
          tag: 'Etiquetas',
          lead: 'Contatos',
          checkout: 'Compras',
        },
      },
      broadcast: {
        title: 'Selecione uma lista',
        listLabel: 'Escolha uma lista de contatos',
        subtitle: 'Definir início',
        manualLabel: 'Iniciar manualmente',
        manualDescription: 'Ao ativar sua automação, ela será enviada imediatamente',
        scheduledLabel: 'Agendar início',
        scheduledDescription:
          'Ao agendar, a automação será executada na data definida e depois arquivada',
        startDate: 'Data de início',
        startTime: 'Hora',
      },
    },
    setupChannel: {
      whatsapp: {
        titleMaxInstances: 'Não é possível adicionar número',
        descriptionMaxInstances:
          'Limite de números de whatsapp atingido. Não é possível adicionar novos números.',
      },
    },
    setupAction: {
      actionTypeDrawer: {
        title: 'Executar uma ação',
        addTag: 'Adicionar etiquetas',
        removeTag: 'Remover etiquetas',
      },
      addTagsDrawer: {
        goBack: 'VOLTAR',
        title: 'Adicionar etiquetas',
        label: 'Selecione uma ou mais etiquetas',
        placeholder: 'Criar uma etiqueta',
      },
      removeTagsDrawer: {
        goBack: 'VOLTAR',
        title: 'Remover etiquetas',
        label: 'Selecione uma ou mais etiquetas',
      },
    },
    setupConditional: {
      setupDrawer: {
        title: 'Criar condicional',
        label: 'A condição atender',
        placeholder: 'Selecione uma condição',
        allRulesApply: 'Todas as regras abaixo',
        someRulesApply: 'Alguma regra abaixo',
        addConditional: 'Adicione mais uma condição',
        target: {
          buttonName: 'Adicione uma ação',
          trueTitle: 'Então...',
          falseTitle: 'Se não...',
        },
      },
      conditionalForm: {
        placeholder: 'Selecionar',
        and: 'e',
        or: 'ou',
      },
      tagApplied: { placeholder: 'Selecione a etiqueta' },
      matchLeadAttribute: {
        attributePlaceholder: 'Selecione um atributo',
        valuePlaceholer: 'Adicione um atributo',
      },
    },
    setupDelay: {
      drawer: { title: 'Criar tempo de espera', label: 'Duração' },
    },
    setupEmail: {
      setupDrawer: {
        title: 'Enviar e-mail',
        domainSubtitle: 'Selecione o remetente',
        domainLabel: 'Enviar de:',
        domainLink_Trans:
          'Para realizar o envio de e-mails, você precisa ter um domínio conectado e configurar um e-mail de envio. <Link>Conecte seu domínio ou adquira um novo</Link>',
        subjectSubtitle: 'Crie o seu e-mail',
        subjectLabel: 'Assunto',
        subjectTooltip:
          'Linha que descreve o tema do e-mail, ajuda o destinatário a identificar sobre o que se trata',
        subjectPlaceholder: 'Título da mensagem',
        emailHeader: 'Cabeçalho prévio',
        emailHeaderPlaceholder: 'Subtítulo da mensagem',
        editContentButton: 'Editar conteúdo de e-mail',
        linksLabel: 'Links',
      },
      buttonPopover: {
        urlLabel: 'URL do site',
        urlPlaceholder: 'Digite ou cole a URL aqui',
        save: 'Salvar',
      },
      editorDrawer: {
        description: 'Clique no bloco para adicioná-lo',
        finish: 'CONCLUIR',
        title: 'Editar conteúdo do e-mail',
      },
      bubbleMenu: {
        linkControlsPopover: {
          title: 'Inserir URL',
          placeholder: 'Digite ou cole a URL aqui',
          triggerTitle: 'Inserir Link',
        },
        colorControls: {
          textColor: 'Cor do texto{{color}}',
          highlightColor: 'Cor do fundo{{color}}',
        },
        controls: {
          bold: 'Negrito',
          italic: 'Itálico',
          strike: 'Riscado',
          underline: 'Sublinhado',
        },
      },
      controls: {
        blocks: {
          text: 'Texto',
          textTitle: 'Inserir texto',
          image: 'Imagem',
          imageTitle: 'Inserir imagem',
          button: 'Botão',
          buttonTitle: 'Inserir botão',
          insertButtonText: 'Botão #{{number}}',
          divider: 'Divisor',
          dividerTitle: 'Inserir divisor',
        },
        text: {
          textSize: 'Tamanho do texto',
          alignment: 'Alinhamento',
          list: 'Lista',
          emojiAndOthers: 'Emoji e variante',
          emojiTooltipTitle: 'Inserir emoji',
          emojiPopoverTitle: 'Emoji',
          dynamicFieldTooltipTitle: 'Inserir campo variável',
          defaultHeading: 'Defina o conteúdo do seu e-mail',
          defaultParagraph: 'Adicione texto, imagens, botões ou divisores aqui',
          styles: {
            title: 'Título',
            subtitle: 'Subtítulo',
            body: 'Corpo',
            small: 'Pequeno',
          },
          align: {
            left: 'Alinhar texto à esquerda',
            center: 'Alinhar texto ao centro',
            right: 'Alinhar texto à direita',
            justify: 'Justificar texto',
          },
          lists: {
            ordered: 'Inserir lista ordenada',
            unordered: 'Inserir lista',
          },
        },
        image: {
          size: 'Tamanho',
          position: 'Posição',
          defaultText: 'Insira+uma+imagem',
          sizes: {
            big: 'Grande',
            bigTitle: 'Imagem grande',
            medium: 'Média',
            mediumTitle: 'Imagem média',
            small: 'Pequena',
            smallTitle: 'Imagem pequena',
            original: 'Original',
            originalTitle: 'Imagem original',
          },
        },
        divider: {
          color: 'Cor da linha',
          topMargin: 'Superior',
          bottomMargin: 'Inferior',
        },
        button: {
          textLabel: 'Texto do botão',
          textPlaceholder: 'Insira o texto',
          urlLabel: 'URL do site',
          urlPlaceholder: 'Digite ou cole a URL aqui',
          buttonColor: 'Cor do botão',
          textColor: 'Cor do texto',
          widthLabel: 'Largura',
          widthPlaceholder: 'ex: 100px',
          heightLabel: 'Altura',
          heightPlaceholder: 'ex: 40px',
          bold: 'Negrito',
          buttonFormat: 'Formato',
          buttonPosition: 'Posição',
          formats: {
            square: 'Quadrado',
            squareTitle: 'Botão quadrado',
            rounded: 'Arredondado',
            roundedTitle: 'Botão arredondado',
            round: 'Redondo',
            roundTitle: 'Botão redondo',
          },
        },
        align: {
          left: 'Alinhar à esquerda',
          center: 'Alinhar ao centro',
          right: 'Alinhar à direita',
        },
      },
    },
    setupMessage: {
      title: 'Enviar mensagem',
      messageType: {
        text: 'Texto',
        audio: 'Áudio',
        video: 'Vídeo',
        image: 'Imagem',
        file: 'Arquivo',
        collect: 'Capturar resposta',
        delay: 'Delay',
      },
      editSender: {
        telegram: 'Editar robô do telegram',
        whatsapp: 'Editar número do whatsapp',
      },
      delay: {
        typing: 'Digitando',
        popoverTitle: 'Tempo do delay',
        durationLabel: 'Duração',
        second_one: 'Segundo',
        second_other: 'Segundos',
        duration_one: '{{count}} Segundo',
        duration_other: '{{count}} Segundos',
      },
      file: { emptyState: 'Upload de arquivo' },
      image: {
        uploadImage: 'Upload de Imagem',
        or: 'ou',
        insertUrl: 'Inserir URL',
        image: 'Imagem',
        urlPlaceholder: 'Cole a URL da Imagem',
        invalidImageTitle: 'A URL da imagem é inválida',
        invalidImageDescription:
          'A url da sua imagem deve conter a extensão do arquivo (ex: .png, .jpg, .jpeg)',
        save: 'Salvar',
      },
      video: { uploadVideo: 'Upload de vídeo' },
      text: {
        placeholder: 'Digite sua mensagem...',
        emojiPopoverTitle: 'Emoji',
        userData: '{ dados do usuário }',
        dynamicField: {
          title: 'Campo variável',
          name: 'Nome',
          email: 'E-mail',
        },
      },
      collect: {
        button: 'Escolha uma ação',
        popup: {
          fieldType: {
            name: 'Nome',
            telephone: 'Telefone',
            email: 'E-mail',
            custom: 'Campo personalizado',
          },
          button: 'Configurar Captura de Resposta',
          title: 'Capturar Resposta',
          label: 'Salvar resposta do usuário no campo abaixo',
          placeholder: 'Selecionar',
          customLabel: 'Salvar respostas em campo personalizado',
          customPlaceholder: 'Digite o nome do campo',
          noReplyTimeout: 'Se o contato não respondeu em até:',
          timeoutDuration: 'Duração',
          timeoutDurationType: 'Intervalo',
          invalidReply: 'Se o usuário não respondeu corretamente',
          waitingReply: 'Esperando a resposta do contato',
        },
      },
      audio: {
        uploadAudio: 'Upload de áudio',
        recordAudio: 'Gravar um áudio',
        recorder: {
          errorTitle: 'Não foi possível iniciar a gravação.',
          errorDescription:
            'Verifique a entrada de áudio e a permissão de acesso e tente novamente.',
        },
      },
      button: {
        addButton: 'Adicionar botão',
        newButtonText: 'Texto do botão #{{number}}',
        popover: {
          title: 'Botão',
          textLabel: 'Texto do botão',
          labelInvalid: 'Texto do botão é obrigatório',
          urlLabel: 'Link do botão',
          urlPlaceholder: 'Digite ou cole a URL aqui',
          urlInvalid: 'Link deve começar com https://',
          actionLabel: 'Ação do botão',
          emptyAction: 'Escolha uma ação',
          save: 'Salvar',
          delete: 'Deletar',
          tooltip: 'Link e ação não podem ser utilizados simultaneamente',
        },
      },
    },
    importFlow: {
      title: 'Importar automação',
      presentationDrawer: {
        title: 'O que é necessário para esta automação?',
        startAutomation: 'Comece a importar',
      },
      affiliateCode: {
        hasIntegration: 'Integração Startbet Configurada',
        integrationLink_Trans:
          'Não possui uma integração startbet ainda? <Link>Adquirir integração</Link>',
      },
      whatsapp: {
        title: 'Qual é o número de WhatsApp?',
        description:
          'Para realizar o envio de mensagens de WhatsApp, você precisa ter uma máquina de WhatsApp em sua conta.',
        link: 'Adquirir uma máquina',
      },
      telegram: {
        errorTitle: 'Não foi possível conectar o robô',
        errorDescription: 'Verifique o token e tente novamente.',
        title: 'Qual é o robô do telegram?',
        tokenLabel: 'Digite o token da API do seu robô',
        tokenPlaceholder: 'Digite o token',
        description:
          'Para realizar o envio de mensagens de Telegram, você precisa ter um robô do telegram conectado.',
        link: 'Selecione um robô existente ou cadastre um no campo acima.',
      },
      tag: {
        title: 'Qual é a etiqueta?',
        label: 'Escolha uma etiqueta',
        description: 'Selecione uma etiqueta ou ',
        link: 'crie uma nova',
      },
      tagList: {
        title: 'Quais são as etiqueta?',
        label: 'Escolha uma ou mais etiquetas',
        description: 'Selecione as etiquetas ou ',
        link: 'crie novas',
      },
      project: {
        title: 'Para qual projeto você quer importar?',
      },
      productOffer: {
        productLabel: 'Escolha um produto',
        productDescription: 'Selecione um produto ou ',
        productLink: 'registre um novo',
        offerLabel: 'Escolha uma oferta do produto',
        offerDescription: 'Selecione uma oferta do produto ou ',
        offerLink: 'crie uma nova',
      },
      pageFunnel: {
        funnelTitle: 'Qual é o funil de vendas?',
        funnelLabel: 'Escolha um funil de vendas',
        funnelDescription: 'Selecione um funil ou ',
        funnelLink: 'crie um novo',
        pageTitle: 'Qual é a página?',
        pageLabel: 'Escolha uma página',
        pageDescription: 'Selecione uma página de captura ou ',
        pageLink: 'crie uma nova',
      },
      list: {
        title: 'Qual é a lista de contatos?',
        label: 'Escolha uma lista de contatos',
        description: 'Selecione uma lista ou ',
        link: 'crie uma nova',
      },
      email: {
        title: 'Qual é o domínio de e-mail?',
        label: 'Enviar de:',
        description:
          'Para realizar o envio de e-mails, você precisa ter um domínio conectado e configurar um e-mail de envio. ',
        link: 'Conecte seu domínio ou adquira um novo',
      },
      name: {
        title: 'Qual é o nome da automação?',
        label: 'Defina um nome para finalizar a importação.',
        placeholder: 'Digite o nome da automação',
      },
      steps: {
        continue: 'Continuar',
        finish: 'Concluir',
      },
    },
  },
  shared: {
    leadAttributes: {
      name: 'Nome',
      language: 'Idioma',
      profession: 'Profissão',
      birthdate: 'Data de nascimento',
    },
    formatPhoneNumber: {
      invalid: 'Número de telefone deve conter 11 digitos',
      notProvided: 'Número não providenciado',
    },
    copyToClipboard: {
      success: 'Copiado para a área de transferência',
      error: 'Ocorreu um erro ao copiar para a área de transferência',
    },
    array: {
      indexOutOfBounds: 'Índices fora do intervalo do array',
    },
    dynamicField: {
      title1: 'Tipo de campo variável',
      title2: 'Campo variável',
      options: {
        firstName: 'Primeiro nome',
        lastName: 'Sobrenome',
        fullName: 'Nome completo',
        email: 'E-mail',
        phone: 'Celular',
      },
    },
    select: {
      defaultLabel: 'Selecionar',
      timeUnitLabel: 'Intervalo',
    },
    imageDropzone: {
      uploadImage: 'Upload de imagem',
      or: ' ou ',
      insertURL: 'Inserir URL',
      label: 'Imagem',
      placeholder: 'Cole a URL da imagem',
    },
    colorPicker: {
      selectColor: 'Selecione uma cor',
      typeHex: 'Ou digite o código Hex',
    },
  },
  entities: {
    ai: {
      functions: {
        improve: 'Melhorar escrita',
        correct: 'Corrigir ortografia e gramática',
        reduce: 'Encurtar',
        expand: 'Alongar',
        persuasive: 'Tornar mais persuasivo',
        translate: 'Traduzir para o inglês',
      },
      functionsTitle: 'Use IA para editar ou revisar seus textos',
      reviewingAndEditting: 'Revisando e editando seu texto com IA',
      card: {
        waitForResponse: 'Aguarde um momento, estou pensando...',
        insertSuggestion: 'Inserir esta sugestão',
        offerNewSuggestion: 'Oferecer outra sugestão',
      },
    },
    email: {
      placeholder: 'E-mail do remetente',
    },
    payment: {
      transactionTypes: {
        pix: 'Pix',
        boleto: 'Boleto',
        credit: 'Cartão de crédito',
      },
    },
    project: {
      createNew: 'Criar novo projeto',
      placeholder: 'Digite o nome do projeto',
      verifyError: 'Já existe um projeto com este nome.',
    },
    telegram: {
      label: 'Conecte ou selecione um robô existente',
      placeholder: 'Selecione um robô',
      createNew: 'Cadastrar novo robô',
    },
    whatsapp: {
      label: 'Selecione um número existente',
      placeholder: 'Selecionar número de Whatsapp',
      createNew: 'Cadastrar novo número',
    },
    workflow: {
      importFlow: {
        welcomeCard: {
          title: 'Olá, {{username}}',
          description_Trans:
            '<strong>[{{sharedOwnerName}}]</strong> compartilhou a automação <strong>[{{flowName}}]</strong> com você! Siga as instruções para concluir a importação na sua conta.',
        },
        requiredActions: {
          title: 'Ações necessárias',
          description_Trans:
            'Para que a automação funcione corretamente, você precisará ajustar algumas configurações. A importação só será concluída <strong>após completar todas as ações solicitadas.</strong>',
        },
        summaryItems: {
          configure: 'Configurar',
          acquire: 'Adquirir',
          emailDescription: 'Domínio de e-mail.',
          listDescription: 'Lista de contatos.',
          tagDescription: 'Etiquetas.',
          pageFunnelDescription: 'Página de captura de leads.',
          telegramDescription: 'Robô do Telegram.',
          whatsappDescription: 'Máquina de WhatsApp.',
          affiliateCodeDescription: 'Integração Startbet.',
          productOfferDescription: 'Produtos e ofertas.',
        },
      },
    },
  },
  dropzone: {
    error: {
      'file-invalid-type': {
        title: 'Tipo de arquivo inválido',
        description:
          'Selecione um arquivo do tipo {{accept, list(style: short; type: disjunction;)}}',
      },
      'file-too-large': {
        title: 'Arquivo grande demais',
        description:
          'Selecione um arquivo de até {{maxSize, number(notation: compact; style: unit; unit: byte; unitDisplay: narrow;)}}',
      },
      'file-too-small': {
        title: 'Arquivo pequeno demais',
        description:
          'Selecione um de pelo menos {{minSize, number(notation: compact; style: unit; unit: byte; unitDisplay: narrow;)}}',
      },
      'too-many-files': {
        title: 'Arquivos demais',
        description: 'Selecione até {{maxFiles}} arquivos',
      },
    },
  },
}
