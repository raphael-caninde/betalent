export default function(scope) {
  function decodeAnswers(encodedAnswer) {
    try {
      return decodeURIComponent(encodedAnswer).replace(/^other:/, '').trim()
    } catch (error) {
      scope.error(`Failed to decode answer: ${encodedAnswer}`, error)
      return encodedAnswer.trim()
    }
  }

  const translateAnswers = async(userKyc, simplifiedKyc) => {
    const translatedAnswers = {}
    const { data } = userKyc
    const questions = Object.keys(data)

    for (const questionId of questions) {
      const questionData = data[questionId]

      let answerValue
      if (typeof questionData === 'object' && questionData.value) {
        answerValue = questionData.value
      } else if (typeof questionData === 'string') {
        answerValue = questionData
      } else {
        scope.warn(`Unexpected format for question ${questionId}:`, questionData)
        continue
      }

      if (typeof answerValue === 'string' && answerValue.includes(',')) {
        const multipleAnswers = answerValue.split(',').map(answer => answer.trim())

        const translatedAnswersArray = multipleAnswers.map((answer) => {
          const translated =
            simplifiedKyc?.[questionId]?.answers?.[answer] || decodeAnswers(answer)
          return translated
        })
        translatedAnswers[questionId] = translatedAnswersArray.join(', ')
        continue
      }

      const decodedAnswer = decodeAnswers(answerValue)
      const translatedAnswer =
        simplifiedKyc?.[questionId]?.answers?.[decodedAnswer] || decodedAnswer
      translatedAnswers[questionId] = translatedAnswer
    }

    return translatedAnswers
  }

  return async function kycTranslator(
    userQuestionary,
    simplifiedKyc,
  ) {
    try {
      return await translateAnswers(userQuestionary, simplifiedKyc)
    } catch (error) {
      scope.error(error, 'Error translating users')
      throw error
    }
  }
}
