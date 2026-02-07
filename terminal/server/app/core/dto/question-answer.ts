export interface QuestionAnswerDTO {
  id: string
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
  questionId: string
  serviceOrderId: string
  metadata: unknown
  answer: string | null
  subSection: number
  question: {
    id: string
    createdAt: Date
    updatedAt: Date
    deletedAt: Date | null
    servicesType: string
    sectionType: string
    question: string
    hasManualEntry: boolean | null
    actionHandler: string | null
    order: number
  } | null
}

export type QuestionAnswersDTO = QuestionAnswerDTO[]
