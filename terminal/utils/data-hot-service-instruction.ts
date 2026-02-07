export const hotMapInstruction = [
  { id: '1', title: '1. Área', description: 'Indicar a Planta e área onde ocorrerá o serviço.' },
  {
    id: '2',
    title: '2. Data de início da PT',
    description: 'Indicar a data de previsão de início da PT.',
  },
  {
    id: '3',
    title: '2.1. Data Final PT',
    description: 'Indicar a data de previsão de finalização da PT.',
  },
  {
    id: '4',
    title: '3. Nº da OS',
    description:
      'Indicar o número da Ordem de Serviço. Caso não possua pode ser assinalado com um traço ou preenchido com o termo NA.',
  },
  { id: '5', title: '4. Turno', description: 'Indicar o turno (ex.: 7:30x16:30).' },
  {
    id: '6',
    title: '5. Número de pessoas',
    description: 'Indicar o nº de pessoas envolvidas no serviço, incluindo o Requisitante da PT.',
  },
  { id: '7', title: '6. Empresa(s)', description: 'Indicar o nome da(s) empresa(s).' },
  {
    id: '8',
    title: '7. Primeiro requisitante credenciado',
    description: 'Indicar o Nome do primeiro requisitante credenciado que emita a PT.',
  },
  {
    id: '9',
    title: '7.1. Segundo requisitante credenciado',
    description: 'Indicar o Nome do segundo requisitante credenciado que emita a PT.',
  },
  {
    id: '10',
    title: '8. Nível de Serviço',
    description: 'Indicar o nível do serviço baseando-se nos exemplos definidos no IT-03-SHI ou na matriz de risco.',
  },
  {
    id: '11',
    title: '9. Descrição detalhada da atividade, local e ferramentas',
    description:
      'Indicar corretamente e de forma detalhada a atividade a ser executada, o local e as ferramentas a serem utilizadas.',
  },
  {
    id: '12',
    title: '9.1. Ferramentas que serão utilizadas',
    description: 'Indicar as ferramentas a serem utilizadas na execução da PT.',
  },
  {
    id: '13',
    title: '10. Avaliação Física do Equipamento',
    description:
      'Situação em que o equipamento precisa estar para execução do serviço.\n* Caso indique SIM = não há risco para o executante /processo.\n* Caso indique Não = existe risco que deve ser mitigado ou informado ao executante.\n* Caso indique NA = a avaliação não se aplica ao serviço.',
  },
  {
    id: '14',
    title: '11. Anexos da operação',
    description: 'Identificar e marcar o(s) anexo(s) que serão utilizados na operação',
  },
  {
    id: '15',
    title: '12. Anexos a serem utilizados',
    description: 'Identificar e marcar o(s) anexo(s) que serão utilizados para o serviço.',
  },
  {
    id: '16',
    title: '13. Planejamento da tarefa/ Identificação dos riscos',
    description: 'Identificar e marcar somente o(s) risco(s) que envolvem o serviço.',
  },
  {
    id: '17',
    title: '14. Proteções necessárias / providências',
    description:
      'Indicar as proteções para a execução do serviço mantendo coerência com a identificação do risco indicado no campo 13.',
  },
  {
    id: '18',
    title: '15. Outras providências / verificações',
    description:
      'O preenchimento deste campo é obrigatório sempre que o serviço necessitar análise de oxigênio, presença de gases e/ou explosividade, ruído calor, etc. Observação: Serviço que durante a execução venha desenvolver substâncias inflamáveis, tóxicas, e/ou radioativas (ex.: Pintura, gamagrafia e/ou liberação de serviços em equipamento contendo produto), deve-se preencher os campos indicativos de presença destas substâncias e adotar medidas de segurança cabíveis.',
  },
  {
    id: '19',
    title: '16. Necessidade de uso de EPI',
    description:
      'Indicar EPIs (básico e/ou específico) necessários para a execução de serviço em área operacional ou conforme avaliação da tarefa e exigência da área.',
  },
  {
    id: '20',
    title: '17. Declaração dos Emitentes',
    description: 'Ao assinarem, o Emitente e o Requisitante assumem que cumpriram as exigências do procedimento da PT.',
  },
  {
    id: '21',
    title: '18. Revalidação',
    description: 'Campo destinado a revalidação nos casos citados no IT-03-SHI.',
  },
  {
    id: '22',
    title: '19. Baixa e encerramento da PT',
    description:
      'Ao assinarem o Emitente e o Requisitante indicam que o serviço foi concluído ou não e o horário de conclusão, garantido que as verificações e providências no final do serviço foram tomadas.\n19.1 Verificações das condições de entrada dos equipamentos e condições de área para encerramento da PT = Indicar as condições da entrega do trabalho sobre o símbolo indicado.\n(SIM) Satisfatório, serviço OK (NÃO) Não atende, serviço não OK (NA) Não Aplicável\n19.2 Serviço concluído = informar se o serviço foi concluído o horário de conclusão do serviço e os nomes (legíveis) e assinaturas do emitente e o Requisitante.',
  },
  {
    id: '23',
    title: '20. Anexo de devolução de equipamentos',
    description: 'Campo destinado a inserir o anexo de devolução de equipamentos.',
  },
  {
    id: '24',
    title: '21. Conhecimento da(s) área(s) / serviço(s) envolvido(s) / afetado(s) com o(s) serviço(s).',
    description: ' Campo destinado para assinatura dos responsáveis pelas áreas envolvidas/afetadas com o serviço.',
  },
  {
    id: '25',
    title: '22. Nome(s) dos Executantes envolvidos no serviço',
    description:
      'Relacionar todos os trabalhadores envolvidos no serviço coletando a assinatura para assegurar conhecimento das atividades e seus controles.',
  },
  {
    id: '26',
    title: '23. Observações',
    description: 'Campo destinados para recomendações para realização da atividade com segurança.',
  },
]
