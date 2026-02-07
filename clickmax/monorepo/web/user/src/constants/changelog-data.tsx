interface Update {
  id?: string
  title: string
  type: string
  description: string
  action?: React.ReactNode
}

interface PreviousUpdateItem {
  data?: string
  date?: string
  updates: Update[]
  pictureUrl?: string
  pictureBg?: string
}

type ChangelogData = Record<string, { previousUpdate: PreviousUpdateItem[] }>

export const changelogData: ChangelogData = {
  pt: {
    previousUpdate: [
      {
        date: '12 de fevereiro de 2025',
        updates: [
          {
            title: 'Novas Evoluções',
            type: 'editor',
            description:
              'Nas últimas semanas, o Clickmax passou por uma série de evoluções estratégicas, entregando novas funcionalidades e aprimorando sua infraestrutura para oferecer uma experiência ainda mais eficiente e intuitiva aos seus usuários.',
          },
          {
            title: 'Upload e Controle de Assets nos Projetos',
            type: 'products',
            description:
              'Novo sistema de gerenciamento de assets dentro dos projetos, possibilitando organização e controle eficiente de arquivos.',
          },
          {
            title: 'Nova Seleção de Templates de Páginas e Funis',
            type: 'products',
            description:
              'Melhorias na escolha de templates para páginas e funis, proporcionando uma experiência mais intuitiva e personalizável.',
          },
          {
            title: 'Flags de Templates: Gratuito, Premium e Especial',
            type: 'products',
            description:
              'Categorização dos templates para diferenciar acessos e oferecer opções conforme o plano do usuário.',
          },
          {
            title: 'Compartilhamento de Workflow',
            type: 'products',
            description:
              'Permite que usuários compartilhem workflows personalizados, ampliando a colaboração e reaproveitamento de processos.',
          },
          {
            title: 'Importação de Workflow Compartilhado',
            type: 'products',
            description:
              'Funcionalidade para importar workflows compartilhados, agilizando a implementação de automações.',
          },
          {
            title: 'Migração do ENTRI para a Nova Versão e Adição de Free Domains',
            type: 'products',
            description:
              'Atualização do sistema ENTRI, permitindo o uso de domínios gratuitos para novos usuários.',
          },
          {
            title: 'Evento de Carrinho Abandonado',
            type: 'products',
            description: 'Notificação e recuperação de clientes que não finalizaram compras.',
          },
          {
            title: 'Envio de Documentos via WhatsApp (workflows e broadcast)',
            type: 'products',
            description:
              'Implementação do envio de arquivos diretamente pelo WhatsApp nos fluxos de automação.',
          },
          {
            title: 'Ajuste nos Splits (repasse do dinheiro para o Seller)',
            type: 'products',
            description: 'Melhorias nos repasses financeiros para afiliados e vendedores.',
          },
          {
            title: 'Refatoração de Payments (para implementar Pagamentos em Fila)',
            type: 'products',
            description:
              'Reestruturação do sistema de pagamentos para otimização e agilidade nos processamentos.',
          },
          {
            title: 'Redesign (E-mail Builder - Broadcast)',
            type: 'products',
            description:
              'Atualização visual e funcional do construtor de e-mails para campanhas e broadcasts.',
          },
          {
            title: 'Botões de Telegram e E-mail',
            type: 'products',
            description:
              'Inclusão de botões rápidos para interação via Telegram e E-mail nas páginas de venda.',
          },
          {
            title: '+ Templates de Páginas e Funis',
            type: 'products',
            description:
              'Adição de novos templates focados em estratégias de vendas e automação de funis.',
          },
          {
            title: 'Exit Popup',
            type: 'products',
            description:
              'Implementação de pop-ups de saída para capturar leads e recuperar possíveis clientes.',
          },
          {
            title: 'Payments',
            type: 'products',
            description:
              'Ajustes nas customizações e implementação de reCAPTCHA para tokens de cartão.',
          },
          {
            title: 'Page Builder:',
            type: 'products',
            description: 'Melhorias na listagem de páginas, checkout e orderbump.',
          },
          {
            title: 'Funnel Builder:',
            type: 'products',
            description: 'Melhorias na troca de produtos e novo modal de seleção de templates.',
          },
          {
            title: 'Workflow Builder:',
            type: 'products',
            description:
              'Suporte a múltiplas tags; Permitir envio de e-mails/mensagens após dias (exemplo: após 3 dias) e não apenas minutos; Pacote de triggers adicionais;Tradução do sistema; Wizard para importação de um workflow; Gravação de áudio para WhatsApp e Telegram; Funcionalidades avançadas para workflow e broadcast, incluindo sequências automáticas de mensagens.',
          },
          {
            title: 'Infraestrutura',
            type: 'products',
            description:
              'Melhorias no sistema de monitoramento da plataforma para garantir maior disponibilidade para os usuários; Melhorias na infraestrutura do sistema de pagamentos aumentando a performance e segurança nas transações;Ampliação da infraestrutura para suportar as novas funcionalidades.',
          },
        ],
      },
      {
        date: '04 de fevereiro de 2025',
        updates: [
          {
            title: 'Nova Funcionalidade no Construtor de Páginas',
            type: 'editor',
            description:
              'Agora, você pode inserir um componente chamado “Summary” nas suas páginas de checkout. Ele é um resumo do pedido, que reúne todas as principais informações para o seu cliente visualizar de forma rápida e prática. O Summary facilita o acompanhamento dos pedidos e torna a comunicação se torna mais clara, aumentando a credibilidade do processo.',
          },
          {
            title: 'Páginas e Funis',
            type: 'pages',
            description:
              'O Clickmax está sempre evoluindo. Aprimoramos ainda mais os templates de páginas e funis, resolvendo possíveis bugs e tornando a plataforma mais prática, além de aperfeiçoar as configurações para envio de mensagens de forma intuitiva e funcional para você.',
          },
          {
            title: 'Integrações',
            type: 'integration',
            description:
              'Ampliamos as ferramentas de integração com o Clickmax. Agora, você pode integrar seu projeto à plataformas como a Stripe e Yampi de forma acessível no menu “Integrações”, criando ainda mais oportunidades de otimizar seus contatos, estratégias e vendas. ',
          },
        ],
      },
      {
        date: '08 de janeiro de 2025',
        updates: [
          {
            title: 'Nova Área no Dashboard',
            type: 'dashboard',
            description:
              'Agora, você tem uma nova área no dashboard onde pode ter controle total dos seus arquivos. Isso facilita o gerenciamento de imagens e arquivos usados nas suas páginas de vendas e campanhas.',
          },
          {
            title: 'Aprimoramento da Integração com o Telegram',
            type: 'integration',
            description:
              'O Clickmax aprimorou a integração com o Telegram, oferecendo mais flexibilidade e controle para você gerenciar suas comunicações diretamente pela plataforma.',
          },
          {
            title: 'Subida de Imagens para Páginas de Vendas',
            type: 'pages',
            description:
              'Agora é possível subir imagens diretamente para utilizar nas suas páginas de vendas. Esta funcionalidade está totalmente integrada com o upload de imagens do page builder, proporcionando uma experiência mais fluida.',
          },
          {
            title: 'Armazenamento de Arquivos PDF',
            type: 'files',
            description:
              'Você agora pode salvar arquivos PDF que serão entregues aos seus leads após o preenchimento de formulários de captura. Isso inclui PDFs de vendas ou brindes, entregues automaticamente quando um usuário completa o cadastro em qualquer formulário inserido nas suas páginas de captura.',
          },
        ],
      },
      {
        date: '03 de dezembro de 2024',
        updates: [
          {
            title: 'Mais opções de integrações',
            type: 'kyc',
            description:
              'O Clickmax aprimorou ainda mais as integrações com ManyChat e Vunel. Além disso, agora você pode criar integrações e receber ou enviar seus contatos (leads) da plataforma StartBet. Crie listas, envie mensagens personalizadas e emails para transformar contatos em clientes.',
          },
          {
            title: 'Melhor experiência de checkout',
            type: 'checkout',
            description:
              'A tela e o fluxo de checkout foram otimizados para facilitar ainda mais a sua captação de vendas. Com uma melhor experiência para o seu usuário, aumentamos a chance de conversão dos seus produtos.',
          },
          {
            title: 'Remova projetos inabilitados',
            type: 'affiliates',
            description:
              'A opção de remover projetos que estão inabilitados compartilhados por outro produtor da sua lista, para otimizar a visualização dos seus projetos, sejam próprios ou como afiliado.',
          },
        ],
      },
      {
        date: '05 de novembro de 2024',
        updates: [
          {
            title: 'Uma nova experiência personalizada para o seu perfil',
            type: 'kyc',
            description:
              'Em breve, sua experiência no Clickmax estará ainda mais personalizada! Ao fazer login, você pode ser escolhido para responder uma pesquisa curta sobre a sua trajetória nas vendas digitais e quais as suas maiores necessidades. Com isso, poderemos tornar o seu uso das nossas ferramentas ainda melhor e mais prático para o que você precisa.',
          },
          {
            title: 'Novas funcionalidades na sua área de contatos',
            type: 'leads',
            description:
              'Agora, sua lista de contatos está ainda mais completa e eficiente. Você pode filtrar seus contatos por diversas opções, personalizar as colunas de visualização, adicionar contatos manualmente e ainda acessar um preview do histórico de cada contato. Com a opção de visualização Kanban, você pode organizar cada coluna por etiquetas dos seus leads e aprimorar suas estratégias facilmente.',
          },
          {
            title: 'Envie áudios para seus contatos',
            type: 'automations',
            description:
              'Habilitamos a opção de fazer upload de um áudio pronto ou gravar um áudio diretamente no fluxo de mensagens para WhatsApp e Telegram. Essa é uma forma fácil e prática de fortalecer sua conexão com os seus contatos e reter ainda mais resultados nas suas estratégias.',
          },
          {
            title: 'Integração com as principais ferramentas do mercado',
            type: 'integration',
            description:
              'Para oferecer uma experiência ainda mais completa, ampliamos as integrações permitidas no Clickmax com as principais plataformas. Você pode integrar ManyChat e Vunel para receber leads (contatos), o Notion para gerenciamento de projetos, Slack para comunicação e gerenciamento de equipes, Discord para criação de comunidades para engajamento, Drive e Dropbox para acesso a pastas e muito mais. Acesse a aba Integrações e confira.',
          },
          {
            title: 'Traduza suas páginas e venda globalmente',
            type: 'page-builder',
            description:
              'Nosso construtor de páginas agora tem a opção de tradução automática para diversas línguas. Basta clicar no ícone da IA, representado pelas três estrelas, e clicar em “Traduzir”.',
          },
          {
            title: 'Personalização de checkouts',
            type: 'checkout',
            description:
              'Ainda no nosso construtor de páginas, agora você pode personalizar o seu checkout sem necessariamente ter um produto já cadastrado no seu projeto. É muito mais eficiência e praticidade para você criar suas estratégias!',
          },
        ],
      },
      {
        date: '02 de outubro de 2024',
        updates: [
          {
            title: 'Crie com novos templates',
            type: 'template',
            description:
              'Ampliamos as opções de templates para você utilizar nas suas estratégias. São diversos templates validados por especialistas para páginas, funis, e-mails e mensagens para você vender mais.',
          },
          {
            title: 'Integração com Outsider',
            type: 'integration',
            description:
              'Outsider e Clickmax estão cada vez mais juntos! Agora, você conta com um cadastro único para as duas plataformas e vai poder construir um fluxo para criar uma página que vai direto para o seu curso na Outsider, e usar o checkout do Clickmax para vender e entregar assinaturas.',
          },
          {
            title: 'Cadastro da Conta Bancária para IOPAY',
            type: 'seller',
            description:
              'Agora, contamos com um cadastro junto a IOPAY que direciona o usuário direto para a sua página de seller, para receber seus pagamentos com mais praticidade.',
          },
          {
            title: 'Importe leads de outras plataformas',
            type: 'leads',
            description:
              'Seus leads das plataformas Manychat e Vunel podem ser integrados ao Clickmax para você direcionar estratégias de comunicação e vender aos potenciais clientes com assertividade.',
          },
          {
            title: 'Realize saques e reembolsos',
            type: 'payments',
            description:
              'Agora, você pode solicitar facilmente o saque dos valores recebidos para sua conta bancária. E, se algum aluno pedir reembolso na plataforma, você pode realizar esse processo manualmente.',
          },
          {
            title: 'Venda produtos sem moderação no Orderbump',
            type: 'funnel',
            description:
              'Para você ampliar seus ganhos no Clickmax, você pode adicionar produtos não moderados no orderbump. Se tiver aprovado, eles serão exibidos no checkout para o seu cliente, aumentando as suas oportunidades de vender.',
          },
        ],
      },
      {
        date: '08 de setembro de 2024',
        updates: [
          {
            title: 'Templates',
            type: 'template',
            description:
              'Construímos dezenas de templates novos para você só precisar adaptar as informações para o seu produto ou serviço. São templates para soluções como milhas aéreas, redes sociais, venda de Infoprodutos de fianças, IA,artes marciais, e muito mais. Entre nas opções de templates de funis e confira!',
          },
          {
            title: 'Page Builder',
            type: 'page-builder',
            description:
              'No construtor de páginas, você pode configurar qualquer botão para abertura de um PopUp, com a possibilidade de integrar um checkout dentro dele. Nesse checkout, é possível adicionar um novo produto. Isso torna a finalização da venda muito mais simples e prática para seu cliente!',
          },
          {
            title: 'Funil Builder',
            type: 'funnel',
            description:
              'Criar uma página de vendas profissional para o seu produto ficou ainda mais fácil. Ao cadastrar seu produto em uma página em branco, ela vem com um template padrão. Acrescentamos mensagens de alerta para você ficar atento aos passos certos de cadastro na plataforma e facilitar a jornada para suas vendas digitais.',
          },
          {
            title: 'Checkout',
            type: 'checkout',
            description:
              'Agora, assim que você cria um produto, pode inserir a recorrência do pagamento, escolhendo entre as opções mensal, trimestral ou anual. Também criamos novos alertas, como produto pendente e de conta bancária, para você aproveitar nossa plataforma com mais praticidade. Além disso, integramos melhorias nos alertas de compra.',
          },
          {
            title: 'Afiliados',
            type: 'affiliate',
            description:
              'Você já pode cadastrar afiliados ao seu produto, que vão vender o seu produto ganhando uma comissão. Na página de afiliados, você pode conferir todos os produtos ao qual é afiliado, além de poder configurar os afiliados dos seus produtos.',
          },
          {
            title: 'Coprodução',
            type: 'co-production',
            description:
              'Você pode cadastrar um co-produtor ao seus produtos, em que ele receberá uma comissão por cada venda realizada. E, na sua dashboard, acrescentamos uma lista de todos os produtos que você está cadastrado como coprodutor, com o seu valor, tipo e receita compartilhada.',
          },
          {
            title: 'Dashboard de vendas',
            type: 'dashboard',
            description:
              'Nossa dashboard está ainda mais completa com a listagem de vendas separada por produtos normais, vendas em recorrência e vendas de afiliados, para otimizar a sua organização dentro da plataforma.',
          },
        ],
      },
      {
        date: '08 de Agosto de 2024',
        updates: [
          {
            title: 'Afiliados',
            type: 'affiliate',
            description:
              'Implementamos o programa de afiliados para seus projetos. Você pode convidar pessoas para serem afiliados aos seus produtos e receber solicitações para afiliação. É possível pode afiliar seu projeto com atualização automática para seus afiliados ou com a opção do seu afiliado editar suas páginas e funis.',
          },
          {
            title: 'Envie mensagens por Workflow de WhatsApp e Telegram',
            type: 'workflow',
            description:
              'Você pode criar  fluxo de mensagens onde é possível capturar uma resposta do usuário, como nome, telefone, e-mail, URL, data e muitos outros dados relevantes dos seus leads.',
          },
          {
            title: 'Novos templates',
            type: 'templates',
            description:
              'Trabalhamos em diversos novos templates de páginas e funis validados por especialistas para você vender seus produtos digitais com uma página profissional. Acesse o construtor e confira.',
          },
          {
            title: 'Importe leads manualmente',
            type: 'leads',
            description:
              'Criamos uma página para você cadastrar e gerenciar seus leads, importando e exportando dados com facilidade, e organizando suas estratégias para contatar o seu cliente na hora certa.',
          },
          {
            title: 'E-mail builder',
            type: 'email-builder',
            description:
              'Além dos e-mails broadcast, para toda a sua lista de contatos, agora você tem ainda mais facilidade e liberdade para personalizar os seus e-mails, criando jornadas completas de envios com o workflow, aproximando seu produto do seu cliente no momento ideal.',
          },
        ],
      },
      {
        date: 'junho/julho de 2024',
        updates: [
          {
            title: 'Novo dashboard',
            type: 'dashboard',
            description:
              'Com a atualização do dashboard, você pode visualizar quantos funis e páginas possui dentro de cada projeto, quais seus domínios e todos os seus produtos, oferecendo uma visão geral da sua conta.',
          },
          {
            title: 'Envie eventos para outras plataformas',
            type: 'webhook',
            description:
              'A partir de dados gerados no Clickmax, você pode enviar eventos de webhook para outras plataformas. É possível enviar eventos como páginas, projetos e funis criados, editados e deletados, leads criados e compras realizadas.',
          },
          {
            title: 'Criação de funis com um template',
            type: 'funnel',
            description:
              'Tenha a melhor experiência do mercado para construir funis de captação e vendas com modelos prontos e validados distribuídos em três categorias principais: captação de Interessados para funil de captura; vendas de preço baixo para produtos low ticket; vendas Sucessivas para fluxo de orderbump e downsell/upsell.',
          },
          {
            title: 'Cloaker atualizado',
            type: 'cloacker',
            description:
              'Agora está muito mais fácil e intuitivo para você configurar e proteger os seus links. O passo a passo foi substituído por um formulário simples, e você pode definir quantos cliques o cloaker direciona para a página neutra.',
          },
          {
            title: 'Organize seus leads com o CRM',
            type: 'crm',
            description:
              'Você pode criar listas e etiquetas para manter seus leads organizados e, assim, criar abordagens ainda mais estratégicas para a conversão dos seus produtos.',
          },
          {
            title: 'Venda de produtos pelo funil',
            type: 'funnel',
            description:
              'Inserimos a função de cadastrar e vincular um produto aos projetos, para ser vendido diretamente pelo funil. Isso inclui um checkout personalizado e gateway de pagamentos, atrelando todas as informações das transações automaticamente ao seu Dashboard.',
          },
          {
            title: 'Saque diretamente pelo Clickmax',
            type: 'seller',
            description:
              'Você pode acompanhar todas as suas vendas em “minha conta” e, com a sua conta bancária cadastrada no Clickmax, realizar a transferência dos valores pela plataforma.',
          },
          {
            title: 'Evolução do funil builder',
            type: 'funnel',
            description:
              'Com uma abordagem diferente da anterior, o novo construtor de funil é focado na edição de páginas com produtos e checkouts, conectados da maneira que mais converte. Ele coleta os dados para a gestão do seu negócio automaticamente, potencializando as suas vendas.',
          },
          {
            title: 'Melhore seus textos com a IA',
            type: 'ia',
            description:
              'Disponibilizamos uma IA generativa com linguagem natural para que você possa melhorar seus textos ou encontrar formas mais convincentes de falar o que precisa. Esse recurso pode ser usado em qualquer texto da sua página, inclusive em títulos, e você pode ter quantas versões precisar.',
          },
          {
            title: 'Envie mensagens em massa',
            type: 'automations',
            description:
              'Para você atingir seus leads e clientes de forma mais rápida e eficaz, criamos a função de broadcasting. Com ela, você pode criar campanhas de envio em massa através do e-mail e WhatsApp. Em breve também será possível utilizar um workflow completo de fluxo de mensagens através do Telegram.',
          },
          {
            title: 'Integração avançada de webhooks',
            type: 'webhook',
            description:
              'Integramos e otimizamos os webhooks para plataformas como Ticto, Hotmart, Eduzz, Monetizze, Kiwify, Perfect Pay e Pagar.me. Agora, a comunicação com plataformas de iGaming ficou ainda mais eficiente e instantânea.',
          },
          {
            title: 'Dashboard especial para iGaming',
            type: 'igaming',
            description:
              'Agora contamos com um painel de controle customizado para operadores de iGaming, onde você pode ter uma visão clara e abrangente das atividades do jogo, com insights valiosos para tomar decisões mais estratégicas.',
          },
          {
            title: 'One-Click Buy',
            type: 'funnel',
            description:
              'É possível permitir que seus clientes façam compras rápidas e eficientes em apenas um clique, otimizando o processo de conversão e aumentando a satisfação dos usuários.',
          },
          {
            title: 'Cadastre produtos externos e tenha um CRM eficiente',
            type: 'crm',
            description:
              'Você pode cadastrar produtos de diversas plataformas de vendas, centralizando a gestão das suas conversões de uma forma simplificada e intuitiva. Você pode coletar e exportar contatos em uma interface renovada, para fazer seu gerenciamento de leads com listas e filtros personalizados.',
          },
          {
            title: 'Funis com avanços personalizados de ofertas',
            type: 'funnel',
            description:
              'Crie funis dinâmicos de produtos internos que se adaptam às necessidades dos seus clientes, promovendo ofertas personalizadas que maximizam a conversão em vendas.',
          },
          {
            title: 'Dashboard para afiliados',
            type: 'affiliate',
            description:
              'Agora, afiliados têm acesso a um painel personalizado, onde podem obter seus links, iniciar campanhas de divulgação e visualizar relatórios detalhados de performance.',
          },
        ],
      },
      {
        date: '08 de maio de 2024',
        updates: [
          {
            title: 'Inteligência artificial para textos',
            type: 'dashboard',
            description:
              'Implementamos uma IA que vai te ajudar a criar, aumentar, encurtar ou até mesmo deixar seus textos de anúncios ainda mais persuasivos, te dando 5 opções originais para cada texto. Tudo isso em questão de segundos, assim, você economiza tempo e vende ainda mais rápido. Está tudo automatizado para você vender.',
          },
          {
            title: 'Integração Page Builder com Unsplash',
            type: 'dashboard',
            description:
              'Além de poder usar as fotos salvas no seu computador, agora você pode buscar por imagens de alta resolução no Unsplash, um dos bancos de imagens mais completos que existem.',
          },
          {
            title: 'Novos templates prontos para usar',
            type: 'dashboard',
            description:
              'Também temos novos templates para você criar as suas páginas de vendas, basta copiar seus textos e colar em modelos pré-definido e validados por especialistas no mercado, que abordam temas diversos.',
          },
        ],
      },
      {
        date: '08 de abril de 2024',
        updates: [
          {
            title: 'Nova página “Welcome”',
            type: 'dashboard',
            description:
              'A nova página inicial do Clickmax também passou por um profundo trabalho de design, além de mais intuitiva, também está mais moderna, apresentando as ferramentas de maneira ainda mais simples.',
          },
          {
            title: 'Seção Projetos',
            type: 'dashboard',
            description:
              'Assim como a seção projetos também está de cara nova, com design e texto pensados para facilitar ainda mais a sua experiência na hora de criar, editar e acompanhar seus números.',
          },
          {
            title: 'Melhoria da visualização de página desktop e mobile',
            type: 'dashboard',
            description:
              'A pré-visualização das páginas nos formatos desktop e mobile foram melhoradas pensando na sua experiência. Essa pré-visualização mostra como a página vai ficar quando estiver no ar.',
          },
          {
            title: 'Contador',
            type: 'dashboard',
            description:
              'Agora é possível inserir um cronômetro com contagem regressiva em qualquer página do Page Builder. Utilize essa funcionalidade para criar senso de urgência e escassez em grandes lançamentos e promoções ou até mesmo para ofertas com tempo limitado!',
          },
          {
            title: 'Seções prontas',
            type: 'dashboard',
            description:
              'Mais uma melhoria no pagebuilder! As seções que combinam elementos e te ajudam a construir páginas rapidamente estão ainda mais intuitivas, cole elementos prontos e crie páginas em pouco tempo. Está tudo pronto e você só precisa escolher quais seções deseja mostrar na página e personaliza-las como quiser.',
          },
          {
            title: 'Ajuda contextual',
            type: 'dashboard',
            description:
              'Nossa ajuda contextual segue evoluindo. Disponibilizamos novos artigos ensinando tudo sobre as novas funcionalidades do Clickmax, para você aproveitar ao máximo todas essas ferramentas.',
          },
        ],
      },
      {
        date: '21 de março de 2024',
        updates: [
          {
            title: 'Redesign do Clickmax',
            type: 'dashboard',
            description:
              'Atualizamos alguns elementos da interface do Clickmax, como menu e navegação do topo. Também lançamos modelos de assinatura com checkout transparente e melhoramos nosso fluxo de login.',
          },
          {
            title: 'Pagebuilder Clickmax',
            type: 'others',
            description:
              'Agora você consegue construir e editar páginas com a ferramenta Pagebuilder do Clickmax. Nela, você escolhe quais elementos quer inserir e consegue editá-los, além de poder configurar como sua página será exibida em cada dispositivo - desktop ou mobile.',
          },
          {
            title: 'Ajuda do Pagebuilder',
            type: 'others',
            description:
              'Adicionamos artigos à nossa central de ajuda para que você consiga utilizar todos os recursos do Pagebuilder, garantindo uma experiência completa no processo de criação de suas páginas.',
          },
        ],
      },
      {
        date: '09 de fevereiro de 2024',
        updates: [
          {
            title: 'Templates de funil',
            type: 'funnels',
            description:
              'Foram adicionados novos templates de funil na plataforma. Essa novidade vai melhorar a personalização das suas campanhas. Assim, você ganha mais flexibilidade e cria fluxos mais alinhados aos seus objetivos.',
          },
          {
            title: 'Canais para suporte',
            type: 'others',
            description:
              'Agora ficou mais fácil de se comunicar com o nosso time de suporte. Adicionamos novos pontos de contato, tanto na plataforma como também nos materiais de ajuda. Você também pode falar conosco pelo nosso novo número de WhatsApp.',
          },
          {
            title: 'Novos domínios',
            type: 'domains',
            description:
              'Aprimoramos o fluxo de adição de novos domínios, para tornar a sua experiência mais simples e rápida. Assim, você gerencia múltiplos domínios com facilidade e ganha tempo para focar em outras tarefas.',
          },
          {
            title: 'Analytics de funil',
            type: 'funnels',
            description:
              'Foram adicionados filtros por período de datas no analytics de funil. Agora, é possível filtrar pelos últimos 7, 15 e 30 dias. Com isso, é possível ter uma visão detalhada de períodos específicos e identificar possibilidades de otimização nas suas estratégias.',
          },
          {
            title: 'Cloakers por steps',
            type: 'cloakers',
            description:
              'Melhoramos a funcionalidade de cloakers, que agora pode ser feita por steps. Isso permite que você atinja públicos nos momentos ideais para cada cenário, otimizando o direcionamento dos anúncios para leads e potenciais clientes.',
          },
          {
            title: 'Ajuda contextual',
            type: 'others',
            description:
              'Adicionamos o nosso novo Help Center em mais pontos na plataforma. Nele, você encontra informações mais detalhadas e vídeos explicativos que vão melhorar a sua experiência. Se continuar com dúvidas, é só chamar o nosso suporte.',
          },
          {
            title: 'Termos de uso',
            type: 'others',
            description: 'Atualizamos os nossos termos de uso, você pode acessá-lo clicando aqui.',
          },
          {
            title: 'Importação de funis',
            type: 'funnels',
            description:
              'O processo de importação de funis ficou mais fácil e prático. Assim, você ganha mais tempo para trabalhar em outras atividades.',
          },
        ],
      },
      {
        date: '08 de novembro de 2023',
        updates: [
          {
            title: 'Analytics do Funil',
            type: 'funnels',
            description:
              'A seção de Analytics dos funis foi aprimorada. Essas melhorias facilitarão a tomada de decisões em seus projetos, oferecendo uma visão clara e detalhada dos dados de seu funil, como número de visitas, cliques etc.',
            action: (
              <a
                href="/projects"
                className="cursor-pointer font-medium text-base text-primary-500 leading-6"
              >
                Clique aqui para ver a melhoria
              </a>
            ),
          },
          {
            title: 'Correção',
            type: 'fix',
            description: 'Corrigimos bugs de delay nos vídeos',
          },
        ],
      },
      {
        date: '01 de novembro de 2023',
        updates: [
          {
            title: 'Novo Dashboard',
            type: 'dashboard',
            description:
              'Apresentamos a nova versão do nosso Dashboard! Agora você pode obter uma visão mais ampla de seus projetos tendo acesso ao número de vendas, leads capturados e faturamento total no período de 30 dias, além de outras informações úteis.',
          },
          {
            title: 'Ajuda Contextual',
            type: 'others',
            description:
              'Tornamos sua experiência no Clickmax ainda mais fácil. A Ajuda Contextual fornece orientações práticas, vídeos tutoriais e dicas úteis, simplificando o seu uso e tirando dúvidas que possam surgir. Basta clicar no ponto (i) distribuído pela plataforma para ler as instruções.',
          },
          {
            title: 'Cards do Dashboard',
            type: 'dashboard',
            description:
              'Enriquecemos os cards das seções do Dashboard para exibir dados de vendas por funil, facilitando o acompanhamento de suas integrações via Webhooks.',
          },
        ],
      },
      {
        date: '25 de outubro de 2023',
        updates: [
          {
            title: 'Mais opções para seus projetos',
            type: 'funnels',
            description:
              'Adicionamos mais 9 templates de páginas e funis exclusivos no Clickmax. Agora você pode escolher dentre várias opções por nicho, como fotografia, pet, infantil e outros.',
          },
          {
            title: 'Webhook para Pagar.me',
            type: 'webhooks',
            description:
              'Trabalhamos na integração e otimização dos webhooks para a Pagar.me. Agora você pode monitorar os eventos dessa plataforma em seu dashboard.',
          },
        ],
      },
      {
        date: '18 de outubro de 2023',
        updates: [
          {
            title: 'Novos Templates de Páginas e Funis',
            type: 'funnels',
            description:
              'Adicionamos mais 10 templates diferenciados de páginas e funis de alta conversão, para expandir suas possibilidades de projetos conosco.',
          },
          {
            title: 'Webhook para PerfectPay',
            type: 'webhooks',
            description:
              'Nossas integrações foram otimizadas para a PerfectPay. Agora você pode monitorar os eventos dessa plataforma em seu dashboard e obter uma gestão mais eficiente.',
          },
        ],
      },
      {
        date: '11 de outubro de 2023',
        updates: [
          {
            title: 'Templates de Funis e Páginas',
            type: 'funnels',
            description:
              'Expandimos suas possibilidades! Mais 30 opções de páginas e funis com designs e estilos diferentes foram adicionados.',
          },
        ],
      },
      {
        date: '04 de outubro de 2023',
        updates: [
          {
            title: 'Novos Templates de Páginas e Funis',
            type: 'funnels',
            description:
              'Mais opções de design para seus projetos! Adicionamos mais 30 templates de páginas e funis para facilitar seu processo de criação de campanhas conosco.',
          },
          {
            title: 'Melhoria de Performance',
            type: 'others',
            description:
              'Estamos aprimorando sua experiência em tempo real. Corrigimos bugs gerais e otimizamos a performance de nossas funcionalidades.',
          },
        ],
      },
      {
        date: '20 de setembro de 2023',
        updates: [
          {
            title: 'Nova Seção de Domínios',
            type: 'domains',
            description:
              'Agora é possível ter mais clareza sobre seus domínios no Clickmax, podendo vincular ou desvincular um projeto de um determinado domínio com mais facilidade, e excluir domínios da sua lista com status “desconectado”.',
          },
          {
            title: 'Nova Seção em Projetos',
            type: 'projects',
            description:
              'Novas configurações dos seus projetos, você pode vincular ou desvincular seus domínios disponíveis e acompanhar dados dentro dessa seção, como o status do domínio, número de páginas e funis atrelados a ele e a data de vencimento.',
          },
          {
            title: 'Nova página de Changelog',
            type: 'others',
            description:
              'Nossa seção de changelog está com um novo visual para você acompanhar todas as nossas atualizações.',
          },
          {
            title: 'Templates de Funil',
            type: 'funnels',
            description:
              'Novos modelos prontos de funis. Lançaremos neste período templates de funil para os nichos de Relacionamento e Pets que facilitarão ainda mais o direcionamento do seu produto. A cada semana você terá em mãos mais templates por nicho de mercado.',
          },
          {
            title: 'Templates de Páginas',
            type: 'pages',
            description:
              'Mais 10 templates de páginas com designs diferentes foram adicionados ao construtor de páginas do Clickmax.',
          },
        ],
      },
      {
        date: '13 de setembro de 2023',
        updates: [
          {
            title: 'Templates de Funil',
            type: 'funnels',
            description:
              'Agora é possível selecionar modelos prontos de funis de PLR, Dropshipping, Lançamento, Mentoria e Encapsulado para facilitar ainda mais a sua operação.',
          },
          {
            title: 'Melhoria de Performance',
            type: 'others',
            description:
              'Estamos em constante atualização para tornar sua experiência cada vez mais única, por isso consertamos alguns bugs gerais na plataforma e a performance das funcionalidades.',
          },
        ],
      },
      {
        date: '06 de setembro de 2023',
        updates: [
          {
            title: 'Novo Fluxo de Domínios',
            type: 'domains',
            description:
              'Mais praticidade e organização. Agora é possível definir sua página inicial (home/index) ao seu domínio adicionado ao Clickmax.',
          },
          {
            title: 'Novos Templates de Páginas',
            type: 'pages',
            description:
              'Mais opções de design para os seus projetos! Adicionamos mais 31 opções de templates de páginas com designs e estilos diferentes.',
          },
        ],
      },
      {
        date: '30 de agosto de 2023',
        updates: [
          {
            title: 'Novo Fluxo de Cloakers',
            type: 'cloakers',
            description:
              'Simplificamos ainda mais os cloakers. Agora você pode criar e editar com mais clareza, seguindo um passo a passo simples e intuitivo, além de definir a quantidade de cliques que o cloaker direciona para a página neutra.',
          },
          {
            title: 'Templates de Funil',
            type: 'funnels',
            description:
              'A funcionalidade de Templates de Funil está implementada em Clickmax e em breve, será possível ter acesso a modelos de funis prontos, tornando o lançamento do produto ou serviço ainda mais rápido.',
          },
          {
            title: 'Templates de Páginas',
            type: 'pages',
            description:
              'Enriquecemos nossa biblioteca mais uma vez. Adicionamos mais 19 opções de templates de páginas com designs e estilos diferentes.',
          },
        ],
      },
      {
        date: '25 de agosto de 2023',
        updates: [
          {
            id: 'pu-7',
            title: 'Compartilhamento de Funil ',
            type: 'funnels',
            description:
              'Agora você pode compartilhar seus funis com outros usuários através de um link, permitindo que eles obtenham uma cópia do seu funil. ',
          },
          {
            id: 'pu-8',
            title: 'Webhooks',
            type: 'webhooks',
            description:
              'Nossas integrações foram otimizadas entre as plataformas Monetizze, Eduzz e Kiwify. Agora você pode monitorar os eventos dessas plataformas em seu dashboard, permitindo uma gestão mais eficiente.',
          },
          {
            id: 'pu-9',
            title: 'Templates',
            type: 'pages',
            description:
              'Adicionamos mais opções de templates de páginas para oferecer a você mais opções de designs e estilos!',
          },
        ],
      },
      {
        date: '17 de agosto de 2023',
        updates: [
          {
            title: 'Webhooks',
            type: 'webhooks',
            description:
              'Nossas integrações foram otimizadas entre as plataformas Ticto e Hotmart. Agora você pode monitorar os eventos dessas plataformas em seu dashboard, permitindo uma gestão mais eficiente.',
          },
          {
            title: 'Tela de Preview de Páginas',
            type: 'pages',
            description:
              'Simplificamos a escolha de páginas no nosso construtor. Agora você pode pré-visualizar os templates de páginas antes de selecionar e prosseguir com a edição.',
          },
          {
            title: 'Changelog',
            type: 'others',
            description:
              'Fique sempre por dentro das nossas atualizações. Agora você pode acompanhar quais melhorias estão sendo implantadas em nossa plataforma pela aba de Changelog.',
          },
          {
            title: 'Metatags 1.1',
            type: 'others',
            description:
              'Ampliamos a funcionalidade das Metatags no Clickmax. Agora você pode integrar Metatags de outras plataformas (Facebook Ads, Google Ads, Google Analytics, Taboola, Tiktok Ads, Twitter e Pinterest) em seus domínios, aprimorando a visibilidade e otimização de suas páginas na web.',
          },
          {
            title: 'Newsletter',
            type: 'others',
            description:
              'Em breve, você receberá um e-mail periodicamente com informações sobre nossas atualizações e melhorias, para se manter sempre atualizado sobre o que está por vir no Clickmax.',
          },
          {
            title: 'Templates',
            type: 'pages',
            description:
              'Ampliamos nossa coleção de templates de páginas para oferecer a você mais opções de designs e estilos.',
          },
        ],
      },
    ],
  },
  en: {
    previousUpdate: [
      {
        date: 'February 12, 2025',
        updates: [
          {
            title: 'New Evolutions',
            type: 'editor',
            description:
              'In recent weeks, Clickmax has undergone a series of strategic evolutions, delivering new features and enhancing its infrastructure to provide an even more efficient and intuitive experience for its users.',
          },
          {
            title: 'Upload and Asset Management in Projects',
            type: 'products',
            description:
              'New asset management system within projects, enabling efficient file organization and control.',
          },
          {
            title: 'New Page and Funnel Template Selection',
            type: 'products',
            description:
              'Improvements in template selection for pages and funnels, providing a more intuitive and customizable experience.',
          },
          {
            title: 'Template Flags: Free, Premium, and Special',
            type: 'products',
            description:
              "Template categorization to differentiate access and offer options based on the user's plan.",
          },
          {
            title: 'Workflow Sharing',
            type: 'products',
            description:
              'Allows users to share custom workflows, enhancing collaboration and process reuse.',
          },
          {
            title: 'Importing Shared Workflows',
            type: 'products',
            description:
              'Feature to import shared workflows, speeding up automation implementation.',
          },
          {
            title: 'Migration from ENTRI to the New Version and Addition of Free Domains',
            type: 'products',
            description: 'ENTRI system update, allowing the use of free domains for new users.',
          },
          {
            title: 'Abandoned Cart Event',
            type: 'products',
            description:
              'Notification and recovery of customers who did not complete their purchases.',
          },
          {
            title: 'Sending Documents via WhatsApp (workflows and broadcast)',
            type: 'products',
            description:
              'Implementation of file sending directly through WhatsApp in automation flows.',
          },
          {
            title: 'Adjustment in Splits (fund transfers to Sellers)',
            type: 'products',
            description: 'Improvements in financial transfers for affiliates and sellers.',
          },
          {
            title: 'Refactoring Payments (to implement Queued Payments)',
            type: 'products',
            description: 'Restructuring the payment system for optimization and faster processing.',
          },
          {
            title: 'Redesign (Email Builder - Broadcast)',
            type: 'products',
            description:
              'Visual and functional update of the email builder for campaigns and broadcasts.',
          },
          {
            title: 'Telegram and Email Buttons',
            type: 'products',
            description:
              'Addition of quick interaction buttons for Telegram and Email on sales pages.',
          },
          {
            title: '+ Page and Funnel Templates',
            type: 'products',
            description:
              'Addition of new templates focused on sales strategies and funnel automation.',
          },
          {
            title: 'Exit Popup',
            type: 'products',
            description:
              'Implementation of exit popups to capture leads and recover potential customers.',
          },
          {
            title: 'Payments',
            type: 'products',
            description:
              'Adjustments in customizations and implementation of reCAPTCHA for card tokens.',
          },
          {
            title: 'Page Builder:',
            type: 'products',
            description: 'Improvements in page listing, checkout, and order bump.',
          },
          {
            title: 'Funnel Builder:',
            type: 'products',
            description: 'Improvements in product switching and new template selection modal.',
          },
          {
            title: 'Workflow Builder:',
            type: 'products',
            description:
              'Support for multiple tags; Ability to send emails/messages after days (e.g., after 3 days) and not just minutes; Additional trigger package; System translation; Wizard for importing a workflow; Audio recording for WhatsApp and Telegram; Advanced workflow and broadcast features, including automatic message sequences.',
          },
          {
            title: 'Infrastructure',
            type: 'products',
            description:
              "Improvements in the platform's monitoring system to ensure greater availability for users; Enhancements in the payment system infrastructure, increasing performance and security in transactions; Expansion of infrastructure to support new features.",
          },
        ],
      },
      {
        date: 'February 4, 2025',
        updates: [
          {
            title: 'New functionality in the pages builder',
            type: 'editor',
            description:
              'Now you can insert a component called "Summary" on your checkout pages. It is a summary of the order, which brings together all the main information for your customer to view quickly and practically. Summary facilitates the monitoring of orders and makes communication clearer, increasing the credibility of the process. ',
          },
          {
            title: 'Pages and Funnis',
            type: 'pages',
            description:
              'Clickmax is always evolving. We further enhance page and funnel templates, solving possible bugs and making the platform more practical, as well as improving the configurations for sending messages intuitively and functionally for you. ',
          },
          {
            title: 'Integrations',
            type: 'integration',
            description:
              'We expand the integration tools with CLICKMAX. Now you can integrate your project into the platforms such as Stripe and Yampi accessible in the “Integration” menu, creating even more opportunities to optimize your contacts, strategies and sales. ',
          },
        ],
      },
      {
        date: 'January 8, 2025',
        updates: [
          {
            title: 'New Area on Dashboard',
            type: 'dashboard',
            description:
              'Now, you have a new area on the dashboard where you can have full control of your files. This makes it easier to manage images and files used on your sales pages and campaigns.',
          },
          {
            title: 'Improving Integration with Telegram',
            type: 'integration',
            description:
              'Clickmax has improved integration with Telegram, offering more flexibility and control for you to manage your communications directly through the platform.',
          },
          {
            title: 'Image Upload for Sales Pages',
            type: 'pages',
            description:
              'Now you can upload images directly to use on your sales pages. This functionality is fully integrated with page builder image upload, providing a more fluid experience.',
          },
          {
            title: 'PDF File Storage',
            type: 'files',
            description:
              'You can now save PDF files that will be delivered to your leads after filling out capture forms. This includes PDFs of sales or giveaways, automatically delivered when a user completes registration on any form inserted on your capture pages.',
          },
        ],
      },
      {
        date: 'December 3, 2024',
        updates: [
          {
            title: 'More integration options',
            type: 'kyc',
            description:
              'Clickmax has further improved integrations with ManyChat and Vunel. Furthermore, you can now create integrations and receive or send your contacts (leads) from the StartBet platform. Create lists, send personalized messages and emails to turn contacts into customers.',
          },
          {
            title: 'Best checkout experience',
            type: 'checkout',
            description:
              'The checkout screen and flow have been optimized to make it even easier for you to capture sales. With a better experience for your user, we increase the chance of conversion of your products.',
          },
          {
            title: 'Remove disabled projects',
            type: 'affiliates',
            description:
              'The option to remove disabled projects shared by another producer from your list, to optimize the visualization of your projects, whether your own or as an affiliate.',
          },
        ],
      },
      {
        date: 'October 2, 2024',
        updates: [
          {
            title: 'Create with new templates',
            type: 'template',
            description:
              'We have expanded the template options for you to use in your strategies. There are several templates validated by experts for pages, funnels, emails and messages so you can sell more.',
          },
          {
            title: 'Integration with Outsider',
            type: 'integration',
            description:
              'Outsider and Clickmax are increasingly coming together! Now, you have a single registration for both platforms and you will be able to build a flow to create a page that goes directly to your course on Outsider, and use the Clickmax checkout to sell and deliver subscriptions.',
          },
          {
            title: 'Bank Account Registration for IOPAY',
            type: 'seller',
            description:
              'We now have a registration with IOPAY that directs the user directly to your seller page, to receive payments more conveniently.',
          },
          {
            title: 'Import leads from other platforms',
            type: 'leads',
            description:
              'Your leads from the Manychat and Vunel platforms can be integrated with Clickmax so you can direct communication strategies and sell to potential customers assertively.',
          },
          {
            title: 'Make withdrawals and refunds',
            type: 'payments',
            description:
              'Now, you can easily request a withdrawal of the funds received to your bank account. And, if a student requests a refund on the platform, you can do this process manually.',
          },
          {
            title: 'Sell products without moderation on Orderbump',
            type: 'funnel',
            description:
              'To increase your earnings on Clickmax, you can add unmoderated products to orderbump. If approved, they will be displayed at checkout for your customer, increasing your sales opportunities.',
          },
        ],
      },
      {
        date: 'September 8, 2024',
        updates: [
          {
            title: 'Templates',
            type: 'template',
            description:
              'We have built dozens of new templates so that you only need to adapt the information to your product or service. There are templates for solutions such as airline miles, social networks, sale of bail bonds infoproducts, AI, martial arts, and much more. Check out the funnel template options and check them out!',
          },
          {
            title: 'Page Builder',
            type: 'page-builder',
            description:
              'In the page builder, you can configure any button to open a PopUp, with the possibility of integrating a checkout within it. In this checkout, you can add a new product. This makes finalizing the sale much simpler and more practical for your customer!',
          },
          {
            title: 'Funil Builder',
            type: 'funnel',
            description:
              "Creating a professional sales page for your product has become even easier. When you register your product on a blank page, it comes with a default template. We've added alert messages so you can be aware of the correct steps to register on the platform and make your digital sales journey easier.",
          },
          {
            title: 'Checkout',
            type: 'checkout',
            description:
              'Now, as soon as you create a product, you can enter the payment recurrence, choosing between monthly, quarterly or annual options. We have also created new alerts, such as pending product and bank account, so that you can enjoy our platform with more convenience. In addition, we have integrated improvements to purchase alerts.',
          },
          {
            title: 'Affiliates',
            type: 'affiliate',
            description:
              'You can now register affiliates for your product, who will sell your product and earn a commission. On the affiliates page, you can check all the products you are affiliated with, as well as configure the affiliates for your products.',
          },
          {
            title: 'Co-production',
            type: 'co-production',
            description:
              'You can register a co-producer for your products, who will receive a commission for each sale made. And, on your dashboard, we add a list of all the products you are registered as a co-producer, with their value, type and shared revenue.',
          },
          {
            title: 'Sales Dashboard',
            type: 'dashboard',
            description:
              'Our dashboard is even more complete with a sales list separated by normal products, recurring sales and affiliate sales, to optimize your organization within the platform.',
          },
        ],
      },
      {
        data: 'August 8, 2024',
        updates: [
          {
            title: 'Affiliates',
            type: 'affiliate',
            description:
              'We implement the affiliate program for your projects. You can invite people to be affiliates of your products and receive requests for affiliation. You can affiliate your project with automatic updates for your affiliates or with the option for your affiliate to edit their pages and funnels.',
          },
          {
            title: 'Send messages via WhatsApp and Telegram Workflow',
            type: 'workflow',
            description:
              "You can create message flows where you can capture a user's response, such as name, phone, email, URL, date, and many other relevant data from your leads.",
          },
          {
            title: 'New templates',
            type: 'templates',
            description:
              "We've worked on several new page templates and funnels validated by experts so you can sell your digital products with a professional page. Access the builder and check it out.",
          },
          {
            title: 'Import leads manually',
            type: 'leads',
            description:
              'We created a page for you to register and manage your leads, easily importing and exporting data, and organizing your strategies to contact your customer at the right time.',
          },
          {
            title: 'Email builder',
            type: 'email-builder',
            description:
              'In addition to broadcast emails to your entire contact list, you now have even more ease and freedom to personalize your emails, creating complete sending journeys with the workflow, bringing your product closer to your customer at the ideal time.',
          },
        ],
      },
      {
        date: 'June/July 2024',
        updates: [
          {
            title: 'New dashboard',
            type: 'dashboard',
            description:
              'With the dashboard update, you can view how many funnels and pages you have within each project, your domains and all your products, giving you an overview of your account.',
          },
          {
            title: 'Send events to other platforms',
            type: 'webhook',
            description:
              'From data generated in Clickmax, you can send webhook events to other platforms. You can send events such as pages, projects and funnels created, edited and deleted, leads created and purchases made.',
          },
          {
            title: 'Creating funnels with a template',
            type: 'funnel',
            description:
              'Have the best experience on the market to build acquisition and sales funnels with ready-made and validated models distributed in three main categories: acquisition of Interested Parties for capture funnel; low price sales for low ticket products; Successive sales for orderbump and downsell/upsell flow.',
          },
          {
            title: 'Cloaker updated',
            type: 'cloacker',
            description:
              'It is now much easier and more intuitive for you to configure and protect your links. The step-by-step process has been replaced by a simple form, and you can define how many clicks the cloaker directs to the neutral page.',
          },
          {
            title: 'Organize your leads with CRM',
            type: 'crm',
            description:
              'You can create lists and tags to keep your leads organized and create even more strategic approaches to converting your products.',
          },
          {
            title: 'Selling products through the funnel',
            type: 'funnel',
            description:
              'We have added the function to register and link a product to projects, to be sold directly through the funnel. This includes a customized checkout and payment gateway, automatically linking all transaction information to your Dashboard.',
          },
          {
            title: 'Withdraw directly through Clickmax',
            type: 'seller',
            description:
              'You can track all your sales in “my account” and, with your bank account registered with Clickmax, transfer the amounts through the platform.',
          },
          {
            title: 'Evolution of the funnel builder',
            type: 'funnel',
            description:
              'With a different approach than the previous one, the new funnel builder focuses on editing pages with products and checkouts, connected in the way that converts the most. It automatically collects data for managing your business, boosting your sales.',
          },
          {
            title: 'Improve your texts with AI',
            type: 'ia',
            description:
              'We provide natural language generative AI so you can improve your copy or find more compelling ways to get your point across. This feature can be used on any text on your page, including headlines, and you can have as many versions as you need.',
          },
          {
            title: 'Send bulk messages',
            type: 'automations',
            description:
              'To help you reach your leads and customers more quickly and effectively, we have created the broadcasting function. With it, you can create mass sending campaigns via email and WhatsApp. Soon, it will also be possible to use a complete messaging workflow via Telegram.',
          },
          {
            title: 'Advanced webhook integration',
            type: 'webhook',
            description:
              'We have integrated and optimized webhooks for platforms such as Ticto, Hotmart, Eduzz, Monetizze, Kiwify, Perfect Pay and Pagar.me. Now, communication with iGaming platforms is even more efficient and instantaneous.',
          },
          {
            title: 'Special Dashboard for iGaming',
            type: 'igaming',
            description:
              'We now have a custom dashboard for iGaming operators, where you can have a clear and comprehensive view of gaming activities, with valuable insights to make more strategic decisions.',
          },
          {
            title: 'One-Click Buy',
            type: 'funnel',
            description:
              'You can allow your customers to make quick and efficient purchases in just one click, optimizing the conversion process and increasing user satisfaction.',
          },
          {
            title: 'Register external products and have an efficient CRM',
            type: 'crm',
            description:
              'You can register products from different sales platforms, centralizing the management of your conversions in a simplified and intuitive way. You can collect and export contacts in a renewed interface, to manage your leads with personalized lists and filters.',
          },
          {
            title: 'Funnels with personalized offer advancements',
            type: 'funnel',
            description:
              "Create dynamic internal product funnels that adapt to your customers' needs, promoting personalized offers that maximize sales conversion.",
          },
          {
            title: 'Affiliate Dashboard',
            type: 'affiliate',
            description:
              'Now, affiliates have access to a personalized dashboard, where they can get their links, start advertising campaigns and view detailed performance reports.',
          },
        ],
      },
      {
        date: 'May 08, 2024',
        updates: [
          {
            title: 'Artificial intelligence for texts',
            type: 'dashboard',
            description:
              'We implemented an AI that will help you create, lengthen, shorten or even make your ad texts even more persuasive, giving you 5 original options for each text. All of this in a matter of seconds, saving you time and selling even faster. It´s all automated for you to sell.',
          },
          {
            title: 'Page Builder Integration with Unsplash',
            type: 'dashboard',
            description:
              'In addition to being able to use photos saved on your computer, you can now search for high-resolution images on Unsplash, one of the most complete image banks out there.',
          },
          {
            title: 'New templates ready to use',
            type: 'dashboard',
            description:
              'We also have new templates for you to create your sales pages, just copy your texts and paste them into pre-defined models validated by market experts, which cover different topics.',
          },
        ],
      },
      {
        date: 'April 08, 2024',
        updates: [
          {
            title: 'New “Welcome” page',
            type: 'dashboard',
            description:
              'The new Clickmax home page also underwent in-depth design work, in addition to being more intuitive, it is also more modern, presenting the tools in an even simpler way.',
          },
          {
            title: 'Projects Section',
            type: 'dashboard',
            description:
              'Just like the projects section, it also has a new look, with design and text designed to make your experience even easier when creating, editing and tracking your numbers.',
          },
          {
            title: 'Improved desktop and mobile page view',
            type: 'dashboard',
            description:
              "The preview of pages in desktop and mobile formats has been improved with your experience in mind. This preview shows what the page will look like when it's live.",
          },
          {
            title: 'Accountant',
            type: 'dashboard',
            description:
              'You can now insert a countdown timer on any Page Builder page. Use this functionality to create a sense of urgency and scarcity in major launches and promotions or even for limited time offers!',
          },
          {
            title: 'Sections ready',
            type: 'dashboard',
            description:
              'Another improvement in pagebuilder! The sections that combine elements and help you build pages quickly are even more intuitive, paste ready-made elements and create pages in no time. Everything is ready and you just need to choose which sections you want to show on the page and customize them however you want.',
          },
          {
            title: 'Contextual help',
            type: 'dashboard',
            description:
              "Our contextual help continues to evolve. We've made new articles available teaching you everything about Clickmax's new features, so you can make the most of all these tools.",
          },
        ],
      },
      {
        date: 'March 21, 2024',
        updates: [
          {
            title: 'Clickmax redesign',
            type: 'dashboard',
            description:
              'We´ve updated some elements of the Clickmax interface, such as the menu and top navigation. We´ve also launched subscription models with transparent checkout and improved our login flow.',
          },
          {
            title: 'Pagebuilder Clickmax',
            type: 'others',
            description:
              'Now you can build and edit pages with Clickmax´s Pagebuilder tool. Here, you choose which elements you want to insert and can edit them, in addition to being able to configure how your page will be displayed on each device - desktop or mobile.',
          },
          {
            title: 'Pagebuilder Help',
            type: 'others',
            description:
              'We´ve added articles to our help center so that you can use all of Pagebuilder´s features, ensuring a complete experience in the process of creating your pages.',
          },
        ],
      },
      {
        date: 'February 9, 2024',
        updates: [
          {
            title: 'Funnel templates',
            type: 'funnels',
            description:
              'New funnel templates have been added to the platform. This new feature will improve the personalization of your campaigns. This way, you gain more flexibility and create flows that are more aligned with your goals.',
          },
          {
            title: 'Support channels',
            type: 'others',
            description:
              'Now it is easier to communicate with our support team. We have added new points of contact, both on the platform and in the help materials. You can also talk to us on our new WhatsApp number.',
          },
          {
            title: 'New domains',
            type: 'domains',
            description:
              'We have improved the flow of adding new domains, to make your experience simpler and faster. This way, you can manage multiple domains with ease and save time to focus on other tasks.',
          },
          {
            title: 'Funnel Analytics',
            type: 'funnels',
            description:
              'Filters by date period have been added to funnel analytics. Now, it is possible to filter by the last 7, 15 and 30 days. With this, it is possible to have a detailed view of specific periods and identify possibilities for optimization in your strategies.',
          },
          {
            title: 'Cloakers by steps',
            type: 'cloakers',
            description:
              'We have improved the cloaker functionality, which can now be done in steps. This allows you to reach audiences at the ideal times for each scenario, optimizing the targeting of ads to leads and potential customers.',
          },
          {
            title: 'Contextual help',
            type: 'others',
            description:
              'We have added our new Help Center to more points on the platform. There, you will find more detailed information and explanatory videos that will improve your experience. If you still have questions, just call our support.',
          },
          {
            title: 'Terms of use',
            type: 'others',
            description: 'We have updated our terms of use, you can access it by clicking here.',
          },
          {
            title: 'Import funnels',
            type: 'funnels',
            description:
              'The process of importing funnels has become easier and more practical. This way, you gain more time to work on other activities.',
          },
        ],
      },
      {
        date: 'November 8, 2023',
        updates: [
          {
            title: 'Funnel Analytics',
            type: 'funnels',
            description:
              'The funnel analytics section has been enhanced. These improvements will facilitate decision-making in your projects by providing a clear and detailed view of your funnel data, such as the number of visits, clicks, etc.',
          },
          {
            title: 'Bug Fix',
            type: 'fix',
            description: 'We have fixed video delay bugs.',
          },
        ],
      },
      {
        date: 'November 1, 2023',
        updates: [
          {
            title: 'New Dashboard',
            type: 'dashboard',
            description:
              'Introducing the new version of our Dashboard! Now you can get a broader view of your projects, accessing the number of sales, captured leads, and total revenue in the last 30 days, along with other useful information.',
          },
          {
            title: 'Contextual Help',
            type: 'others',
            description:
              "We've made your experience on Clickmax even easier. Contextual Help provides practical guidance, video tutorials, and useful tips, simplifying your use and addressing any questions that may arise. Just click on the (i) icon distributed across the platform to read the instructions.",
          },
          {
            title: 'Dashboard Cards',
            type: 'dashboard',
            description:
              'We have enriched the cards in the Dashboard sections to display sales data per funnel, making it easier to track your connections via Webhooks.',
          },
        ],
      },
      {
        date: 'October 25, 2023',
        updates: [
          {
            title: 'More Options for Your Projects',
            type: 'funnels',
            description:
              'We have added 9 more exclusive page and funnel templates in Clickmax. Now you can choose from various options by niche, such as photography, pets, children, and more.',
          },
          {
            title: 'Webhook for Pagar.me',
            type: 'webhooks',
            description:
              'We have worked on the integration and optimization of webhooks for Pagar.me. Now you can monitor events from this platform on your dashboard.',
          },
        ],
      },
      {
        date: 'October 18, 2023',
        updates: [
          {
            title: 'New Page and Funnel Templates',
            type: 'funnels',
            description:
              'We have added 10 distinctive templates for high-converting pages and funnels, expanding your project possibilities with us.',
          },
          {
            title: 'Webhook for PerfectPay',
            type: 'webhooks',
            description:
              'Our connections have been optimized for PerfectPay. Now you can monitor events from this platform on your dashboard and achieve more efficient management.',
          },
        ],
      },
      {
        date: 'October 11, 2023',
        updates: [
          {
            title: 'Funnel and Page Templates',
            type: 'funnels',
            description:
              'We have expanded your possibilities! Another 30 options of pages and funnels with different designs and styles have been added.',
          },
        ],
      },
      {
        date: 'October 4, 2023',
        updates: [
          {
            title: 'New Page and Funnel Templates',
            type: 'funnels',
            description:
              'More design options for your projects! We have added 30 more templates for pages and funnels to simplify your campaign creation process with us.',
          },
          {
            title: 'Performance Improvement',
            type: 'others',
            description:
              'We are enhancing your real-time experience. We have fixed general bugs and optimized the performance of our features.',
          },
        ],
      },
      {
        date: 'September 20, 2023',
        updates: [
          {
            title: 'New Domains Section',
            type: 'domains',
            description:
              'Now you can have more clarity about your domains in Clickmax, being able to link or unlink a project from a specific domain more easily, and delete domains from your list with a "disconnected" status.',
          },
          {
            title: 'New Section in Projects',
            type: 'projects',
            description:
              'New settings for your projects, you can link or unlink your available domains and track data within this section, such as domain status, number of pages and funnels associated with it, and the expiration date.',
          },
          {
            title: 'New Changelog Page',
            type: 'others',
            description: 'Our changelog section has a new look for you to follow all our updates.',
          },
          {
            title: 'Funnel Templates',
            type: 'funnels',
            description:
              'New ready-to-use funnel templates. We will release funnel templates for the Relationship and Pets niches in this period, making it even easier to direct your product. Each week you will have more niche-specific templates at your disposal.',
          },
          {
            title: 'Page Templates',
            type: 'pages',
            description:
              '10 more page templates with different designs have been added to the Clickmax page builder.',
          },
        ],
      },
      {
        date: 'September 13, 2023',
        updates: [
          {
            title: 'Funnel Templates',
            type: 'funnels',
            description:
              'Now you can select ready-to-use funnel templates for PLR, Dropshipping, Launch, Mentoring, and Encapsulated to further facilitate your operation.',
          },
          {
            title: 'Performance Improvement',
            type: 'others',
            description:
              'We are constantly updating to make your experience increasingly unique, so we have fixed some general bugs on the platform and improved the performance of its features.',
          },
        ],
      },
      {
        date: 'September 6, 2023',
        updates: [
          {
            title: 'New Domain Flow',
            type: 'domains',
            description:
              'More convenience and organization. Now you can set your home/index page to your domain added to Clickmax.',
          },
          {
            title: 'New Page Templates',
            type: 'pages',
            description:
              'More design options for your projects! We added 31 more page template options with different designs and styles.',
          },
        ],
      },
      {
        date: 'August 30, 2023',
        updates: [
          {
            title: 'New Cloakers Flow',
            type: 'cloakers',
            description:
              'We have simplified cloakers even more. Now you can create and edit with more clarity, following a simple and intuitive step-by-step process, and define the number of clicks that the cloaker directs to the neutral page.',
          },
          {
            title: 'Funnel Templates',
            type: 'funnels',
            description:
              'The Funnel Templates feature is implemented in Clickmax, and soon you will be able to access ready-made funnel models, making the launch of your product or service even faster.',
          },
          {
            title: 'Page Templates',
            type: 'pages',
            description:
              'We have enriched our library once again. We added 19 more page template options with different designs and styles.',
          },
        ],
      },
      {
        date: 'August 25, 2023',
        updates: [
          {
            id: 'pu-7',
            title: 'Funnel Sharing',
            type: 'funnels',
            description:
              'Now you can share your funnels with other users through a link, allowing them to get a copy of your funnel.',
          },
          {
            id: 'pu-8',
            title: 'Webhooks',
            type: 'webhooks',
            description:
              'Our connections have been optimized between the Monetizze, Eduzz, and Kiwify platforms. Now you can monitor events from these platforms on your dashboard, allowing for more efficient management.',
          },
          {
            id: 'pu-9',
            title: 'Templates',
            type: 'pages',
            description:
              'We added more page template options to offer you more design and style choices!',
          },
        ],
      },
      {
        date: 'August 17, 2023',
        updates: [
          {
            title: 'Webhooks',
            type: 'webhooks',
            description:
              'Our connections have been optimized between the Ticto and Hotmart platforms. Now you can monitor events from these platforms on your dashboard, allowing for more efficient management.',
          },
          {
            title: 'Pages Preview Screen',
            type: 'pages',
            description:
              'We simplified the page selection in our builder. Now you can preview page templates before selecting and proceeding with the editing.',
          },
          {
            title: 'Changelog',
            type: 'others',
            description:
              'Stay informed about our updates. Now you can track the improvements being implemented on our platform through the Changelog tab.',
          },
          {
            title: 'Metatags 1.1',
            type: 'others',
            description:
              'We expanded the functionality of Metatags in Clickmax. Now you can integrate Metatags from other platforms (Facebook Ads, Google Ads, Google Analytics, Taboola, Tiktok Ads, Twitter, and Pinterest) into your domains, enhancing visibility and optimization of your web pages.',
          },
          {
            title: 'Newsletter',
            type: 'others',
            description:
              "Soon, you will receive an email periodically with information about our updates and improvements to stay always updated on what's coming in Clickmax.",
          },
          {
            title: 'Templates',
            type: 'pages',
            description:
              'We expanded our collection of page templates to offer you more options for designs and styles.',
          },
        ],
      },
    ],
  },
}
