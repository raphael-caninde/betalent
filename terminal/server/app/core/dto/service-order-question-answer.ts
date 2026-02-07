export interface ServiceOrderQuestionAnswerDTO {
  serviceOrderId: string
  questionAnswers: Array<{
    id: string
    answer: string | null
    metadata?: Record<string, unknown>
    isAdd?: boolean
    signatureId: string | null
  }>
}
