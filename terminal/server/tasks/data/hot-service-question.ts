import { ActionHandlerEnum } from '~/server/types/enums/action-handler.enum'
import { AttachmentTypeEnum } from '~/server/types/enums/attachment-type.enum'
import { SectionTypeEnum } from '~/server/types/enums/section-type.enum'

export const hotServiceQuestionsData = [
  {
    question: 'Drenado / Isento de liquído?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Lavada / Limpo?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Vaporizado?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Descontaminado?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Fora de operação?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Despressurizado?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Isolado do processo?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Com dreno abertos?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Válvulas boqueadas?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Raqueteando?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Purgado com N2?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
  },
  {
    question: 'Outros?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE,
    hasManualEntry: true,
  },
  {
    question: 'Formulário de entrega do equipamento para manutenção',
    sectionType: SectionTypeEnum.ANEXOS_DA_OPERACAO,
    hasManualEntry: true,
  },
  {
    question: 'LOTO/TO (mapa de energia)',
    sectionType: SectionTypeEnum.ANEXOS_DA_OPERACAO,
  },
  {
    question: 'Outros',
    sectionType: SectionTypeEnum.ANEXOS_DA_OPERACAO,
  },
  {
    question: 'Exposição a corrente elétrica',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.ELECTRICAL,
  },
  {
    question: 'Exposição a ruído (acima de 80dB)',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Exposição a agente quimico (especificar)',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    hasManualEntry: true,
  },
  {
    question: 'Exposição a vibração',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Ataque de ser vivo (ex.: animais peçonhentos)',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Contato c/ produto corrosivos/tóxicos/inflamável (especificar)',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.TOXIC_OR_INFLAMMABLE,
    hasManualEntry: true,
  },
  {
    question: 'Contato com superfícies quentes',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Escavações',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.EXCAVATION,
  },
  {
    question: 'Serviço com chama aberta',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Serviço com emissão de centelhas',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Acesso de veículos',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Movimentação de carga manual',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Movimentação de carga mecânica',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Geração de resíduos',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Queda de nível diferente',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Queda de mesmo nível',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Queda de material',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Risco de atropelamento',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Trabalho em altura',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.WORK_AT_HEIGHT,
  },
  {
    question: 'Existência de respiro e vávula de descarga de produto inflamáveis',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.TOXIC_OR_INFLAMMABLE,
  },
  {
    question: 'Uso de ferramentas elétricas',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.ELECTRICAL,
  },
  {
    question: 'Uso de equipamentos sem seguranças intrínseca',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Outros (especificar)',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    hasManualEntry: true,
  },
  {
    question: 'Instalar iluminação',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Escoramento/ Proteção',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Instalação de proteção cx. de drenagem',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Isolar local/área',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Sinalizar área',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Retirada de material',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Ventilar o ambiente',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Revezamento de pessoas',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Instalar coletores',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Monitorar agentes ambientais Nº',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Colocar acesso',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Manter ára molhada',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Instalar cabana de proteção',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Efetuar aterramento',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Verificar ligação de terra',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Etiquetar /ID Equip.',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Raquetear /ID Equip.',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Isolar Equip.',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Sinaliar equipamento',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Amarrar ferramentas',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Cobrir caneletas - Raio: ',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Instalar manta de proteção',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Extintor de ABC - PQS - CO²',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Instaçar sistema de proteção contra queda',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question:
      'Testar os EPI’s e acessórios no trabalho em altura (cinto de paraquedista, talabarte duplo, trava quedas, obsorvedor e outros)',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    actionHandler: ActionHandlerEnum.WORK_AT_HEIGHT,
  },
  {
    question: 'Definir ponto de ancoragem para serviços de resgate nos trabalhos em altura',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    actionHandler: ActionHandlerEnum.WORK_AT_HEIGHT,
  },
  {
    question: 'Outros',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Oxigênio',
    sectionType: SectionTypeEnum.OUTRAS_PROVIDENCIAS_VERIFICACOES,
  },
  {
    question: 'Explosividade',
    sectionType: SectionTypeEnum.OUTRAS_PROVIDENCIAS_VERIFICACOES,
  },
  {
    question: 'Calor (IBUTG)',
    sectionType: SectionTypeEnum.OUTRAS_PROVIDENCIAS_VERIFICACOES,
  },
  {
    question: 'Ruído dB(A)',
    sectionType: SectionTypeEnum.OUTRAS_PROVIDENCIAS_VERIFICACOES,
  },
  {
    question: 'Toxicidade',
    sectionType: SectionTypeEnum.OUTRAS_PROVIDENCIAS_VERIFICACOES,
    actionHandler: ActionHandlerEnum.TOXIC_OR_INFLAMMABLE,
  },
  {
    question: 'EPI’s basicos para área operacional',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
  },
  {
    question: 'Avental de raspa',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
  },
  {
    question: 'Óculos de segurança (Ampla visão)',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
  },
  {
    question: 'Bota de Segurança:',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
    hasManualEntry: true,
  },
  {
    question: 'Protetor Facial',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
  },
  {
    question: 'Cinto de segurança',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
  },
  {
    question: 'Luvas',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
    hasManualEntry: true,
  },
  {
    question: 'Protetor Auricular Plug',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
  },
  {
    question: 'Protetor Auricular Concha',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
  },
  {
    question: 'Máscara Tipo:',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
    hasManualEntry: true,
  },
  {
    question: 'Roupa Especial:',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
    hasManualEntry: true,
  },
  {
    question: 'EPI’s para:',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
    hasManualEntry: true,
  },
  {
    question: 'Sistema de Ar Mandado',
    sectionType: SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI,
  },
  {
    question:
      'Declaramos que os riscos do trabalho descritos foram analisados e controlados e estamos cientes e de pleno acordo com as condições estabelecidas para a sua liberação, execução e acompanhamento. Digulgando as ações em casos emergenciais (Acidentes, alarmes, evasão, etc.)?',
    sectionType: SectionTypeEnum.DECLARACAO_DOS_EMITENTES,
  },
  {
    question: AttachmentTypeEnum.APR,
    sectionType: SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS,
    actionHandler: ActionHandlerEnum.IS_APR,
  },
  {
    question: AttachmentTypeEnum.FISPQ,
    sectionType: SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS,
  },
  {
    question: AttachmentTypeEnum.LISTA_DE_VERIFICACOES,
    sectionType: SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS,
    hasManualEntry: true,
  },
  {
    question: AttachmentTypeEnum.SERVICO_EM_ESPACO_CONFINADO_ANEXO_C,
    sectionType: SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS,
    actionHandler: ActionHandlerEnum.CONFINED_SPACE,
  },
  {
    question: AttachmentTypeEnum.AST,
    sectionType: SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS,
  },
  {
    question: AttachmentTypeEnum.CHECK_LIST,
    sectionType: SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS,
    hasManualEntry: true,
  },
  {
    question: AttachmentTypeEnum.OUTROS,
    sectionType: SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS,
    hasManualEntry: true,
  },
  {
    question: 'Recolhidas ferramentas',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
  },
  {
    question: 'Realizada a limpeza e arrumação da área',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
  },
  {
    question: 'Removida a iluminação',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
  },
  {
    question: 'Cabos elétricos e instalações removidas',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
    actionHandler: ActionHandlerEnum.ELECTRICAL,
  },
  {
    question: 'Removidas as etiquetas',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
  },
  {
    question: 'Removido o aterramento provisório',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
  },
  {
    question: 'Painéis devidamente fechados',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
  },
  {
    question: 'Caps e plugs recolocados ',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
  },
  {
    question: 'Foi inspecionado o local da atividade e adjacências para evitar princípios de incêndio, Ás: ',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
  },
  {
    question: 'Serviços Concluídos?',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
    actionHandler: ActionHandlerEnum.COMPLETED,
  },
  {
    question: 'Horário?',
    sectionType: SectionTypeEnum.BAIXA_ENCERRAMENTO_PT,
  },
  {
    question:
      'Declaramos que os riscos do trabalho descritos foram informados e estamos cientes e de pleno acordo com as condições estabelecidas para a sua liberação, execução e acompanhamento. Digulgando as ações em casos emergenciais (Acidentes, alarmes, evasão, etc.)?',
    sectionType: SectionTypeEnum.NOMES_DOS_EXECUTANTES_ENVOLVIDOS_NO_SERVICO,
  },
]
