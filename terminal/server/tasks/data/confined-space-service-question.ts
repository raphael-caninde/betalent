import { ActionHandlerEnum } from '~/server/types/enums/action-handler.enum'
import { SectionTypeEnum } from '~/server/types/enums/section-type.enum'

export const confinedSpaceServiceQuestionsData = [
  {
    question: 'Oxigênio',
    sectionType: SectionTypeEnum.AVALIACAO_VERIFICACOES_AMBIENTE,
  },
  {
    question: 'Explosividade',
    sectionType: SectionTypeEnum.AVALIACAO_VERIFICACOES_AMBIENTE,
    actionHandler: ActionHandlerEnum.TOXIC_OR_INFLAMMABLE,
  },
  {
    question: 'Calor (IBUTG)',
    sectionType: SectionTypeEnum.AVALIACAO_VERIFICACOES_AMBIENTE,
  },
  {
    question: 'Ruído dB(A)',
    sectionType: SectionTypeEnum.AVALIACAO_VERIFICACOES_AMBIENTE,
  },
  {
    question: 'Toxicidade',
    sectionType: SectionTypeEnum.AVALIACAO_VERIFICACOES_AMBIENTE,
    actionHandler: ActionHandlerEnum.TOXIC_OR_INFLAMMABLE,
  },

  {
    question: 'Foi assegurado o devido isolamento no espaço avaliado na PT?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },

  {
    question: 'Os monitoramentos (testes) iniciais da atmosfera no espaço confinado form avaliados na PT?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'Foi instalado sistema de monitoramento contínuo da Explosividade e Oxigênio?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'Foi assegurado a realização de bloqueios, travamentos e etiquetagens?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'O Espaço Confinado está devidamente condicionado para exercução do serviço?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'Foi instalado sistema de ventilação / exaustão no espaço confinado?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'Utilizado iluminação geral à prova de explosão de 12 ou 24 volt?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'Foi instalados sistema de aterramento?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'Foi instalado dispositivo DR?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'Os equipamentos elétricos e eletrônicos são certificados?',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
    actionHandler: ActionHandlerEnum.ELECTRICAL,
  },
  {
    question: 'Foi assegurado o procedimento de comunicação entre os envolvidos? ',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
    hasManualEntry: true,
  },
  {
    question: 'Foi assegurado o procedimento resgate dos executantes? ',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'Foi assegurado o  procedimento de proteção de movimentação vertical? ',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
    hasManualEntry: true,
  },
  {
    question: 'Foi assegurado a todos os envolvidos no serviço foram treinados devidamente? ',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'Foi assegurado a utilização dos equipamentos de proteção individual',
    sectionType: SectionTypeEnum.AVALIACAO_DOS_PROCEDIMENTOS_ESPACO_CONFINADO,
  },
  {
    question: 'SERVIÇO NO ESPAÇO CONFINADO CONCLUÍDO?',
    sectionType: SectionTypeEnum.ENCERRAMENTO_ESPACO_CONFINADO,
    actionHandler: ActionHandlerEnum.COMPLETED,
  },
  {
    question:
      ' Declaramos que estamos autorizados a adentar o espaço confinado relacionado e cientes dos riscos que estão estabelecidos para liberação, execução e acompanhamento. Divulgando as ações em casos emergenciais (Acidentes, alarmes, evasão, etc)?',
    sectionType: SectionTypeEnum.RELACAO_DOS_TRABALHADORES_AUTORIZADOS,
  },
]
