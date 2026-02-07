import { kyc } from '@clickmax/config'

export default function(scope) {
  return async function simplifyKyc(version) {
    const [questionnaire] = kyc.filter(item => item.version === version)
    const simplified = {}

    for (const question of questionnaire.questions) {
      const questionId = question.id
      const questionText = question.question.pt
      const answers = {}

      if (question.answers) {
        for (const answer of question.answers) {
          answers[answer.id] = answer.answer.pt
        }
      }

      simplified[questionId] = {
        question: questionText,
        answers,
      }
    }

    return simplified
  }
}
