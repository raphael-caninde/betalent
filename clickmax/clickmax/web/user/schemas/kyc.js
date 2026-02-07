import { z } from 'zod'

const KycSchema = {
  question1Schema: z.object({
    options: z.enum(['answer1', 'answer2', 'answer3', 'answer4'], {
      required_error: 'Error.options'
    })
  }),
  question2Schema: z.object({
    options: z.enum(['answer1', 'answer2', 'answer3', 'answer4', 'answer5'], {
      required_error: 'Error.options'
    })
  }),
  question3Schema: z.object({
    options: z.enum(['answer1', 'answer2', 'answer3', 'answer4', 'answer5', 'answer6', 'answer7', 'answer8', 'answer9', 'answer10'], {
      required_error: 'Error.options'
    })
  }),
  question4Schema: z.object({
    options: z.enum(['answer1', 'answer2', 'answer3', 'answer4', 'answer5'], {
      required_error: 'Error.options'
    })
  }),
  question5Schema: z.object({
    projectName: z.string('Error.projectName')
  }),
}

export default KycSchema
