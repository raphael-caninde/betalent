import { ActionHandlerEnum } from '~/server/types/enums/action-handler.enum'
import { AttachmentTypeEnum } from '~/server/types/enums/attachment-type.enum'
import { SectionTypeEnum } from '~/server/types/enums/section-type.enum'

export const coldServiceQuestionsData = [
  {
    question: 'Drenado / Isento de liquído?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Lavada / Limpo?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Vaporizado?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Descontaminado?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Fora de operação?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Despressurizado?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Isolado do processo?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Com dreno abertos?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Válvulas boqueadas?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Raqueteando?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Purgado com N2?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
  },
  {
    question: 'Outros?',
    sectionType: SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA,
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
    question: 'Escavações',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.EXCAVATION,
  },
  {
    question: 'Movimentação de carga',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Manual',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Mecânica',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Trabalho em altura (ex: telhada, balancim, andaime com risco de queda com nível diferente)',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.WORK_AT_HEIGHT,
  },
  {
    question: 'Exposição a correntes elétricas',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.ELECTRICAL,
  },
  {
    question: 'Risco de atropelamento',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Contato com produto corrosivos/tóxicos/inflamável',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.TOXIC_OR_INFLAMMABLE,
  },
  {
    question: 'Exposição à temperaturas',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Exposição à radiação lonizante',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    actionHandler: ActionHandlerEnum.TOXIC_OR_INFLAMMABLE,
  },
  {
    question: 'Geração de Resíduo',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Trabalho com geração de poeiras / fungos / gases / vapores',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Exposição à microorganismos / ataque de ser vivos',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },

  {
    question: 'Exposição à ruído acima do nível de Ação [ < 80 dB(A)]',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Contato com superfícies quentes',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Outros (especificar)',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
    hasManualEntry: true,
  },
  {
    question: 'Não identificado risco da tarefa',
    sectionType: SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS,
  },
  {
    question: 'Escoramento',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Colocar acesso',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Isolar área',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Área de movimentação isolada',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Corda para auxílio da movimentação',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Patrolar a máquina local adequado',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Amarrar as ferramentas',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Cinto, talaberte, trava quedas, absorvedor e outros',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Ponto de ancoragem para resgate',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Desenergizar',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Etiquetar',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Isolar área',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Isolar / sinalizar',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Interditar rua(s)',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: '',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Isolar local',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Instalar Coletor',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Exaustão',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Revezamento',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Instalar Ventilação',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Instalar exaustão',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Isolar / sinalizar',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Interditar rua(s)',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: '',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Isolar local',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Instalar Coletor',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: '',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Monitorar com o Multi Gás',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Troca do filtro',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Ar respirável',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Isolar / sinalizar',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Inspecionar o local',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: '',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: 'Usar proteção auditiva',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: 'Revezamento de pessoas',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },

  {
    question: 'Monitorar com o decibelímetro',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
  },
  {
    question: '',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: '',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: '',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },

  {
    question: '',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },

  {
    question: '',
    sectionType: SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS,
    hasManualEntry: true,
  },
  {
    question: '',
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
    question: 'Bota de Segurança',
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
    question: 'Serviços concluídos?',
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
