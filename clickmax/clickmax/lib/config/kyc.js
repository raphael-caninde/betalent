export const currentVersion = '1.0.2'

export default [
  {
    version: '1.0.2',
    questions: [
      {
        id: 'question01',
        title: {
          pt: 'Olá, ',
          en: 'Hello, ',
        },
        description: {
          pt: 'Queremos saber sua experiência para oferecer as melhores dicas. Se você está começando, sugerimos opções mais simples. Se já é experiente, mostramos ferramentas avançadas. O Clickmax se adapta ao seu ritmo!',
          en: 'We want to know your experience so we can offer you the best tips. If you are just starting out, we suggest simpler options. If you are already experienced, we show you advanced tools. Clickmax adapts to your pace!',
        },
        question: {
          pt: 'Você já tem um produto para vender?',
          en: 'Do you already have a product to sell?',
        },
        // radioField, checkboxField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Já possuo um produto para vender',
              en: 'I already have a product to sell',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Tenho ideia de um produto mas ainda vou criá-lo',
              en: 'I have an idea for a product but I\'m still going to create it',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Não tenho ideia do que vender',
              en: 'I have no idea what to sell',
            },
          },
        ],
      },
      {
        id: 'question02',
        title: {
          pt: 'Queremos melhorar sua experiência com vendas.',
          en: 'We want to improve your sales experience.',
        },
        description: {
          pt: 'Por isso nos diga exatamente suas intenções sobre os produtos que deseja vender para que possamos adaptar futuramente nossa solução para você.',
          en: 'Therefore, tell us exactly what you intend to sell, so that we can adapt our solution for you in the future.',
        },
        question: {
          pt: 'O que você vende ou ainda deseja vender online? (Você pode escolher mais de uma opção)',
          en: 'What do you sell or want to sell online? (You can choose more than one option)',
        },
        // radioField, checkboxField or textField
        type: 'checkboxField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Cursos Online',
              en: 'Online Courses',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Eventos',
              en: 'Events',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Serviços',
              en: 'Services',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'E-books',
              en: 'E-books',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Audio-books / Podcasts',
              en: 'Audio-books / Podcasts',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'Webnários',
              en: 'Webinars',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Planilhas',
              en: 'Spreadsheets',
            },
          },
          {
            id: 'answer08',
            answer: {
              pt: 'Produtos físicos',
              en: 'Physical products',
            },
          },
          {
            id: 'answer09',
            answer: {
              pt: 'Templates',
              en: 'Templates',
            },
          },
          {
            id: 'answer10',
            answer: {
              pt: 'Mentorias',
              en: 'Mentoring',
            },
          },
          {
            id: 'answer11',
            answer: {
              pt: 'MasterMinds',
              en: 'MasterMinds',
            },
          },
          {
            id: 'answer12',
            answer: {
              pt: 'Softwares / Ferramentas',
              en: 'Softwares / Tools',
            },
          },
          {
            id: 'other',
            answer: {
              pt: 'Outros [Descreva]',
              en: 'Others [Describe]',
            },
          },
        ],
      },
      {
        id: 'question03',
        title: {
          pt: 'Qual o seu nível?',
          en: 'What is your level?',
        },
        description: {
          pt: 'Temos funis para iniciantes e para negócios que já faturam venderem ainda mais.',
          en: 'We have funnels for beginners and for businesses that already make money to sell even more.',
        },
        question: {
          pt: 'Quanto você já faturou com Marketing digital até hoje?',
          en: 'How much have you earned with digital marketing so far?',
        },
        // radioField, checkboxField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Nunca vendi',
              en: 'I never sold',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Até R$10.000',
              en: 'Up to R$10,000',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Até R$50.000',
              en: 'Up to R$50,000',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Até R$100.000',
              en: 'Up to R$100,000',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Até R$500.000',
              en: 'Up to R$500,000',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'Até R$2.000.000',
              en: 'Up to R$2,000,000',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Mais de R$2.000.000',
              en: 'More than R$2,000,000',
            },
          },
        ],
      },
      {
        id: 'question04',
        title: {
          pt: 'Tudo em um só lugar!',
          en: 'All in one place!',
        },
        description: {
          pt: 'O Clickmax vai te libertar de todas essas ferramentas, por isso queremos saber quais você já usou para tornar o Clickmax cada vez mais completo.',
          en: 'Clickmax will free you from all these tools, so we want to know which ones you have already used to make Clickmax increasingly complete.',
        },
        question: {
          pt: 'Que ferramentas você já usou?',
          en: 'What tools have you used?',
        },
        // radioField, checkboxField or textField
        type: 'checkboxField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Não uso nenhuma',
              en: 'I don\'t use any',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Webflow',
              en: 'Webflow',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Wordpress/Elementor',
              en: 'Wordpress/Elementor',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Hotmart',
              en: 'Hotmart',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'ClickFunnels',
              en: 'ClickFunnels',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'Funnelytics',
              en: 'Funnelytics',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Devzapp',
              en: 'Devzapp',
            },
          },
          {
            id: 'answer08',
            answer: {
              pt: 'Active Campaign',
              en: 'Active Campaign',
            },
          },
          {
            id: 'answer09',
            answer: {
              pt: 'MailChimp',
              en: 'MailChimp',
            },
          },
          {
            id: 'answer10',
            answer: {
              pt: 'Sellflux',
              en: 'Sellflux',
            },
          },
          {
            id: 'answer11',
            answer: {
              pt: 'Hostgator',
              en: 'Hostgator',
            },
          },
          {
            id: 'other',
            answer: {
              pt: 'Outra(s) [Descreva quais]',
              en: 'Others [Describe which ones]',
            },
          },
        ],
      },
      {
        id: 'question05',
        title: {
          pt: 'Tudo isso está incluído.',
          en: 'All of this is included.',
        },
        description: {
          pt: 'Sabendo o que você mais precisa podemos direcionar melhor como você pode começar.',
          en: 'By knowing what you need most, we can better direct how you can get started.',
        },
        question: {
          pt: 'O que você mais precisa agora?',
          en: 'What do you need most right now?',
        },
        // radioField, checkboxField or textField
        type: 'checkboxField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Hospedagem gratuita',
              en: 'Free hosting',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Construir páginas sem programar',
              en: 'Build pages without programming',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Construir funis',
              en: 'Build funnels',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'CRM - Gerenciar meus contatos e listas',
              en: 'CRM - Manage my contacts and lists',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Criar produtos com checkout',
              en: 'Create products with checkout',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'Disponibilizar minhas vídeo-aulas',
              en: 'Make my video classes available',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Construir uma comunidade',
              en: 'Build a community',
            },
          },
          {
            id: 'answer08',
            answer: {
              pt: 'Afiliar para vender produtos e ganhar comissão',
              en: 'Affiliate to sell products and earn commission',
            },
          },
          {
            id: 'answer09',
            answer: {
              pt: 'Enviar emails',
              en: 'Send emails',
            },
          },
          {
            id: 'answer10',
            answer: {
              pt: 'Enviar whatsapp',
              en: 'Send whatsapp',
            },
          },
          {
            id: 'answer11',
            answer: {
              pt: 'Enviar telegram',
              en: 'Send telegram',
            },
          },
          {
            id: 'other',
            answer: {
              pt: 'Outro(s) [Descreva]',
              en: 'Other [Describe]',
            },
          },
        ],
      },
      {
        id: 'projectName',
        title: {
          pt: 'Um nome que organiza tudo',
          en: 'A name that organizes everything',
        },
        description: {
          pt: 'Escolha um nome para organizar seu projeto dentro da plataforma. Ele vai aparecer no seu painel e relatórios. Você pode criar vários projetos e gerenciar tudo facilmente aqui no Clickmax!',
          en: 'Choose a name to organize your project within the platform. It will appear on your dashboard and reports. You can create multiple projects and manage everything easily here on Clickmax!',
        },
        question: {
          pt: 'Como você gostaria de chamar este projeto?',
          en: 'What would you like to call this project?',
        },
        // radioField, checkboxField or textField
        type: 'textField',
        label: {
          pt: 'Exemplo: Lançamento de Curso XYZ',
          en: 'Example: Launching XYZ Course',
        },
      },
    ],
  },
  {
    version: '1.0.1',
    questions: [
      {
        id: 'question01',
        title: {
          pt: 'Olá, ',
          en: 'Hello, ',
        },
        description: {
          pt: 'Queremos saber sua experiência para oferecer as melhores dicas. Se você está começando, sugerimos opções mais simples. Se já é experiente, mostramos ferramentas avançadas. O Clickmax se adapta ao seu ritmo!',
          en: 'We want to know your experience so we can offer you the best tips. If you are just starting out, we suggest simpler options. If you are already experienced, we show you advanced tools. Clickmax adapts to your pace!',
        },
        question: {
          pt: 'Você já tem um produto para vender?',
          en: 'Do you already have a product to sell?',
        },
        // radioField, checkboxField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Já possuo um produto para vender',
              en: 'I already have a product to sell',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Tenho ideia de um produto mas ainda vou criá-lo',
              en: 'I have an idea for a product but I\'m still going to create it',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Não tenho ideia do que vender',
              en: 'I have no idea what to sell',
            },
          },
        ],
      },
      {
        id: 'question02',
        title: {
          pt: 'Queremos melhorar sua experiência com vendas.',
          en: 'We want to improve your sales experience.',
        },
        description: {
          pt: 'Por isso nos diga exatamente suas intenções sobre os produtos que deseja vender para que possamos adaptar futuramente nossa solução para você.',
          en: 'Therefore, tell us exactly what you intend to sell, so that we can adapt our solution for you in the future.',
        },
        question: {
          pt: 'O que você vende ou ainda deseja vender online? (Você pode escolher mais de uma opção)',
          en: 'What do you sell or want to sell online? (You can choose more than one option)',
        },
        // radioField, checkboxField or textField
        type: 'checkboxField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Cursos Online',
              en: 'Online Courses',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Eventos',
              en: 'Events',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Serviços',
              en: 'Services',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'E-books',
              en: 'E-books',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Audio-books / Podcasts',
              en: 'Audio-books / Podcasts',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'Webnários',
              en: 'Webinars',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Planilhas',
              en: 'Spreadsheets',
            },
          },
          {
            id: 'answer08',
            answer: {
              pt: 'Produtos físicos',
              en: 'Physical products',
            },
          },
          {
            id: 'answer09',
            answer: {
              pt: 'Templates',
              en: 'Templates',
            },
          },
          {
            id: 'answer10',
            answer: {
              pt: 'Mentorias',
              en: 'Mentoring',
            },
          },
          {
            id: 'answer11',
            answer: {
              pt: 'MasterMinds',
              en: 'MasterMinds',
            },
          },
          {
            id: 'answer12',
            answer: {
              pt: 'Softwares / Ferramentas',
              en: 'Softwares / Tools',
            },
          },
          {
            id: 'other',
            answer: {
              pt: 'Outros [Descreva]',
              en: 'Others [Describe]',
            },
          },
        ],
      },
      {
        id: 'question03',
        title: {
          pt: 'Fique tranquilo, estamos apenas saber uma média.',
          en: 'Don\'t worry, we\'re just getting an average.',
        },
        description: {
          pt: 'Precisamos desse dado para entender a realidade de quem está usando nossa plataforma e tornar as nossas oferta mais acessíveis a você.',
          en: 'We need this data to understand the reality of those who are using our platform and make our offers more accessible to you.',
        },
        question: {
          pt: 'Quanto você já faturou com Marketing digital até hoje?',
          en: 'How much have you earned with digital marketing so far?',
        },
        // radioField, checkboxField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: '0',
              en: '0',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Até R$10.000',
              en: 'Up to R$10,000',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Até R$50.000',
              en: 'Up to R$50,000',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Até R$100.000',
              en: 'Up to R$100,000',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Até R$500.000',
              en: 'Up to R$500,000',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'Até R$2.000.000',
              en: 'Up to R$2,000,000',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Mais de R$2.000.000',
              en: 'More than R$2,000,000',
            },
          },
        ],
      },
      {
        id: 'question04',
        title: {
          pt: 'Tudo em um só lugar!',
          en: 'All in one place!',
        },
        description: {
          pt: 'Saberemos exatamente o que você gosta faremos nosso possível para agradar você.',
          en: 'We will know exactly what you like and we will do our best to please you.',
        },
        question: {
          pt: 'Para vender seus produtos online (pensando em todos os processos: De construir a página até automatizar mensagens de e-mail que você envia aos seus clientes) quais plataformas você utiliza?',
          en: 'To sell your products online (thinking about all the processes: From building the page to automating email messages that you send to your customers) which platforms do you use?',
        },
        // radioField, checkboxField or textField
        type: 'checkboxField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Não uso nenhuma',
              en: 'I don\'t use any',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Hotmart',
              en: 'Hotmart',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'ClickFunnels',
              en: 'ClickFunnels',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Funnelytics',
              en: 'Funnelytics',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'OptimizePress',
              en: 'OptimizePress',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'Hostinger',
              en: 'Hostinger',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Hostgator',
              en: 'Hostgator',
            },
          },
          {
            id: 'answer08',
            answer: {
              pt: 'Wix',
              en: 'Wix',
            },
          },
          {
            id: 'answer09',
            answer: {
              pt: 'Wordpress',
              en: 'Wordpress',
            },
          },
          {
            id: 'answer10',
            answer: {
              pt: 'Devzapp',
              en: 'Devzapp',
            },
          },
          {
            id: 'answer11',
            answer: {
              pt: 'Mailchimp',
              en: 'Mailchimp',
            },
          },
          {
            id: 'other',
            answer: {
              pt: 'Outros [Descreva quais]',
              en: 'Others [Describe which ones]',
            },
          },
        ],
      },
      {
        id: 'question05',
        title: {
          pt: 'As funcionalidades que você adora.',
          en: 'The features you love.',
        },
        description: {
          pt: 'Vamos adaptar nossa plataforma para que você faça tudo o que deseja de forma simples, sem precisar sair dela.',
          en: 'We will adapt our platform so that you can do everything you want in a simple way, without having to leave it.',
        },
        question: {
          pt: 'Das plataformas que você escolheu anteriormente qual você considera melhor? E por que? (você pode falar sobre mais de uma plataforma)',
          en: 'Of the platforms you have chosen previously, which do you consider to be the best? And why? (you can talk about more than one platform)',
        },
        // radioField, checkboxField or textField
        type: 'textField',
        label: {
          pt: 'Descrever',
          en: 'Describe',
        },
      },
      {
        id: 'question06',
        title: {
          pt: 'O valor que você vê.',
          en: 'The value you see.',
        },
        description: {
          pt: 'A sua opinião importa! Precisamos entender o que você considera relevante em uma plataforma de vendas.',
          en: 'Your opinion matters! We need to understand what you consider relevant in a sales platform.',
        },
        question: {
          pt: 'Quais as funcionalidades você considera indispensáveis dentro de uma plataforma quando se trata de vender um produto online? (Você pode selecionar mais de uma opção)',
          en: 'What features do you consider essential within a platform when it comes to selling a product online? (You can select more than one option)',
        },
        // radioField, checkboxField or textField
        type: 'checkboxField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Construtor de páginas',
              en: 'Page builder',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Construtor de funis',
              en: 'Funnel builder',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Área de membros',
              en: 'Members area',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Criar produto e checkout',
              en: 'Create product and checkout',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Hospedagem de domínio',
              en: 'Domain hosting',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'Marketplace (local para contratar ou se afiliar a um produto ou serviço)',
              en: 'Marketplace (place to hire or affiliate with a product or service)',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Automatização de mensagens de E-mail, Whatsapp e Telegram.',
              en: 'Automation of E-mail, Whatsapp and Telegram messages.',
            },
          },
          {
            id: 'other',
            answer: {
              pt: 'Outro [Descreva]',
              en: 'Other [Describe]',
            },
          },
        ],
      },
      {
        id: 'question07',
        title: {
          pt: 'O custo-benefício importa!',
          en: 'Cost-benefit matters!',
        },
        description: {
          pt: 'Queremos saber quanto você gasta para que possamos ajustar os valores de acordo com suas necessidades.',
          en: 'We want to know how much you spend so we can adjust the amounts according to your needs.',
        },
        question: {
          pt: 'Qual seu custo mensal médio com Softwares e aplicativos ? (Chatgpt, Hotmart, Wix, Hosgator etc...)',
          en: 'What is your average monthly cost for software and applications? (Chatgpt, Hotmart, Wix, Hosgator, etc.)',
        },
        // radioField, checkboxField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Não gasto nada',
              en: 'I don\'t spend anything',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Menos de R$100',
              en: 'Less than R$100',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'De R$100 à R$499',
              en: 'From R$100 to R$499',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'De R$ 500 à R$999',
              en: 'From R$500 to R$999',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'De R$ 1.000 à R$4.999',
              en: 'From R$1,000 to R$4,999',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'De R$5.000 à R$9.999',
              en: 'From R$5,000 to R$9,999',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Mais de R$10.000',
              en: 'More than R$10,000',
            },
          },
        ],
      },
      {
        id: 'question08',
        title: {
          pt: 'Para melhorar, queremos saber o que você não gosta.',
          en: 'To improve, we want to know what you don\'t like.',
        },
        description: {
          pt: 'O que te gera dificuldade e por quê? Queremos entender isso diretamente de você.',
          en: 'What is causing you difficulty and why? We want to understand this directly from you.',
        },
        question: {
          pt: 'Pensando na sua experiência com plataformas de vendas (Hotmart, Kiwify e outras), quais as suas maiores dificuldades dentro delas?',
          en: 'Thinking about your experience with sales platforms (Hotmart, Kiwify and others), what were your biggest difficulties with them?',
        },
        // radioField, checkboxField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Eram interessantes mas eram complexas então desisti porque demoraria para aprender (Existiam muitas opções)',
              en: 'They were interesting but complex so I gave up because it would take me a long time to learn (There were many options)',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Pareciam muito confusas',
              en: 'They seemed very confusing',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Eram muito caras',
              en: 'They were very expensive',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Não funcionavam bem',
              en: 'They didn\'t work well',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Nunca usei uma ferramenta de vendas',
              en: 'I\'ve never used a sales tool',
            },
          },
        ],
      },
      {
        id: 'question09',
        title: {
          pt: 'Sua idade nos ajuda a identificar o perfil certo.',
          en: 'Your age helps us identify the right profile.',
        },
        description: {
          pt: 'Ajude-nos a entender melhor você e seus gostos para que possamos nos adaptar às suas necessidades.',
          en: 'Help us better understand you and your tastes so that we can adapt to your needs.',
        },
        question: {
          pt: 'Qual a sua idade?',
          en: 'How old are you?',
        },
        // radioField, checkboxField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Menos de 18 anos',
              en: 'Under 18 years old',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'De 18 anos à 25 anos',
              en: 'From 18 to 25 years old',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'De 26 anos à 34 anos',
              en: 'From 26 to 34 years old',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'De 37 anos à 45 anos',
              en: 'De 46 anos à 54 anos',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Mais de 55 anos',
              en: 'Over 55 years old',
            },
          },
        ],
      },
      {
        id: 'projectName',
        title: {
          pt: 'Um nome que organiza tudo',
          en: 'A name that organizes everything',
        },
        description: {
          pt: 'Escolha um nome para organizar seu projeto dentro da plataforma. Ele vai aparecer no seu painel e relatórios. Você pode criar vários projetos e gerenciar tudo facilmente aqui no Clickmax!',
          en: 'Choose a name to organize your project within the platform. It will appear on your dashboard and reports. You can create multiple projects and manage everything easily here on Clickmax!',
        },
        question: {
          pt: 'Como você gostaria de chamar este projeto?',
          en: 'What would you like to call this project?',
        },
        // radioField, checkboxField or textField
        type: 'textField',
        label: {
          pt: 'Exemplo: Lançamento de Curso XYZ',
          en: 'Example: Launching XYZ Course',
        },
      },
    ],
  },
  {
    version: '1.0.0',
    questions: [
      {
        id: 'question01',
        title: {
          pt: 'Olá,',
          en: 'Hello,',
        },
        description: {
          pt: 'Queremos saber sua experiência para oferecer as melhores dicas. Se você está começando, sugerimos opções mais simples. Se já é experiente, mostramos ferramentas avançadas. O Clickmax se adapta ao seu ritmo!',
          en: 'We want to know your experience so we can offer you the best tips. If you are just starting out, we suggest simpler options. If you are already experienced, we show you advanced tools. Clickmax adapts to your pace!',
        },
        question: {
          pt: 'Qual é o seu nível de experiência com marketing digital?',
          en: 'What is your level of experience with digital marketing?',
        },
        // radioField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Sou iniciante (estou começando agora)',
              en: 'I\'m a beginner (I\'m just starting out)',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Tenho alguma experiência (já realizei algumas campanhas)',
              en: 'I have some experience (I have already carried out some campaigns)',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Sou experiente (tenho várias campanhas lançadas)',
              en: 'I am experienced (I have launched several campaigns)',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Sou avançado (domino estratégias avançadas de marketing digital)',
              en: 'I am advanced (I master advanced digital marketing strategies)',
            },
          },
        ],
      },
      {
        id: 'question02',
        title: {
          pt: 'Cada produto merece o funil certo',
          en: 'Every product deserves the right funnel',
        },
        description: {
          pt: 'Diferentes produtos têm estratégias únicas. Sabendo o que você vai cadastrar, podemos sugerir páginas e funis que funcionam melhor para o seu tipo de produto ou serviço. Vamos otimizar seu caminho.',
          en: 'Different products have unique strategies. By knowing what you\'re going to register, we can suggest pages and funnels that work best for your type of product or service. Let us optimize your path.',
        },
        question: {
          pt: 'Qual tipo de produto ou serviço você vai cadastrar no Clickmax agora?',
          en: 'What type of product or service are you going to register with Clickmax now?',
        },
        // radioField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Produto físico',
              en: 'Physical product',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Produto digital (curso, e-book, software, etc.)',
              en: 'Digital product (course, e-book, software, etc.)',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Serviço (consultoria, coaching, atendimento, etc.)',
              en: 'Service (consulting, coaching, customer service, etc.)',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Assinatura (recorrente)',
              en: 'Subscription (recurring)',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Outro',
              en: 'Other',
            },
          },
        ],
      },
      {
        id: 'question03',
        title: {
          pt: 'Seu público tem sua própria linguagem',
          en: 'Your audience has its own language',
        },
        description: {
          pt: 'Cada nicho tem sua própria linguagem e público. Ao nos contar o seu segmento, ajudamos a criar páginas e funis que se conectam diretamente com seus clientes. Vamos falar a língua deles.',
          en: 'Every niche has its own language and audience. By telling us about your niche, we can help you create pages and funnels that connect directly with your customers. We\'ll speak their language.',
        },
        question: {
          pt: 'Qual é o nicho ou segmento do seu produto ou serviço?',
          en: 'What is the niche or segment of your product or service?',
        },
        // radioField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Alimentação e Gastronomia',
              en: 'Food and Gastronomy',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Imóveis e Construção',
              en: 'Real Estate and Construction',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Finanças e Investimentos',
              en: 'Finance and Investments',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Marketing e Vendas',
              en: 'Marketing and Sales',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Relacionamento',
              en: 'Relationship',
            },
          },
          {
            id: 'answer06',
            answer: {
              pt: 'Saúde e Bem-estar',
              en: 'Health and Wellbeing',
            },
          },
          {
            id: 'answer07',
            answer: {
              pt: 'Educação e Cursos Online',
              en: 'Online Education and Courses',
            },
          },
          {
            id: 'answer08',
            answer: {
              pt: 'Tecnologia e Software',
              en: 'Technology and Software',
            },
          },
          {
            id: 'answer09',
            answer: {
              pt: 'Moda e Beleza',
              en: 'Fashion and Beauty',
            },
          },
          {
            id: 'answer10',
            answer: {
              pt: 'Outro',
              en: 'Other',
            },
          },
        ],
      },
      {
        id: 'question04',
        title: {
          pt: 'Sua jornada, nossas ferramentas',
          en: 'Your Journey, Our Tools',
        },
        description: {
          pt: 'Entendendo onde seu negócio está agora, podemos sugerir as ferramentas e templates certos, seja para lançamento, captação de leads ou aumentar vendas. O Clickmax te apoia em cada fase.',
          en: 'By understanding where your business is now, we can suggest the right tools and templates, whether for launching, capturing leads or increasing sales. Clickmax supports you at every stage.',
        },
        question: {
          pt: 'Em que estágio seu projeto ou produto está no momento?',
          en: 'What stage is your project or product at right now?',
        },
        // radioField or textField
        type: 'radioField',
        answers: [
          {
            id: 'answer01',
            answer: {
              pt: 'Estou em fase de lançamento (ainda não vendi)',
              en: 'I\'m in the launch phase (I haven\'t sold it yet)',
            },
          },
          {
            id: 'answer02',
            answer: {
              pt: 'Quero captar leads e construir minha lista',
              en: 'I want to capture leads and build my list',
            },
          },
          {
            id: 'answer03',
            answer: {
              pt: 'Estou focado em aumentar as vendas',
              en: 'I am focused on increasing sales',
            },
          },
          {
            id: 'answer04',
            answer: {
              pt: 'Busco escalar meu negócio',
              en: 'I\'m looking to scale my business',
            },
          },
          {
            id: 'answer05',
            answer: {
              pt: 'Outro',
              en: 'Other',
            },
          },
        ],
      },
      {
        id: 'projectName',
        title: {
          pt: 'Um nome que organiza tudo',
          en: 'A name that organizes everything',
        },
        description: {
          pt: 'Escolha um nome para organizar seu projeto dentro da plataforma. Ele vai aparecer no seu painel e relatórios. Você pode criar vários projetos e gerenciar tudo facilmente aqui no Clickmax!',
          en: 'Choose a name to organize your project within the platform. It will appear on your dashboard and reports. You can create multiple projects and manage everything easily here on Clickmax!',
        },
        question: {
          pt: 'Como você gostaria de chamar este projeto?',
          en: 'What would you like to call this project?',
        },
        // radioField or textField
        type: 'textField',
        label: {
          pt: 'Exemplo: Lançamento de Curso XYZ',
          en: 'Example: Launching XYZ Course',
        },
      },
    ],
  },
]
