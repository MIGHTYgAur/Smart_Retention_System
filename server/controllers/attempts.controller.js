import { supabase } from '../supabase.js'
import { scheduleNextReview } from '../services/schedulerService.js'
import { runUnlockChecker } from '../services/unlockTopicService.js'

function toAnswerMap(answers = []) {
  return answers.reduce((map, answer) => {
    if (answer?.questionId && answer?.selectedOption) {
      map[answer.questionId] = answer.selectedOption.toLowerCase()
    }
    return map
  }, {})
}

function isSameUtcDay(firstDate, secondDate) {
  return firstDate.getUTCFullYear() === secondDate.getUTCFullYear()
    && firstDate.getUTCMonth() === secondDate.getUTCMonth()
    && firstDate.getUTCDate() === secondDate.getUTCDate()
}

export async function submitAttempt(req, res) {
  try {
    const { userId, topicId, answers } = req.body

    if (!userId || !topicId || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: 'userId, topicId, and answers are required' })
    }

    const { data: questions, error: questionsError } = await supabase
      .from('questions')
      .select('id, correct_option')
      .eq('topic_id', topicId)

    if (questionsError) throw questionsError
    if (!questions || questions.length === 0) {
      return res.status(404).json({ error: 'No questions found for this topic' })
    }

    const { data: existingUserTopic, error: userTopicError } = await supabase
      .from('user_topics')
      .select('review_count, last_reviewed_at')
      .eq('user_id', userId)
      .eq('topic_id', topicId)
      .single()

    if (userTopicError) throw userTopicError

    if (existingUserTopic?.last_reviewed_at) {
      const lastReviewedAt = new Date(existingUserTopic.last_reviewed_at)
      const submittedAt = new Date()

      if (isSameUtcDay(lastReviewedAt, submittedAt)) {
        return res.status(409).json({
          error: 'You already submitted a test for this topic today. Please try again tomorrow.',
        })
      }
    }

    const answerMap = toAnswerMap(answers)
    const answeredQuestions = questions.filter((question) => answerMap[question.id])

    if (answeredQuestions.length === 0) {
      return res.status(400).json({ error: 'No valid answers were submitted' })
    }

    const correctCount = answeredQuestions.filter(
      (question) => answerMap[question.id] === question.correct_option?.toLowerCase(),
    ).length

    const totalQuestions = answeredQuestions.length
    const score = Math.round((correctCount / totalQuestions) * 100)
    const now = new Date().toISOString()
    const nextReviewAt = scheduleNextReview(score)
    const nextStatus = score >= 50 ? 'STUDIED' : 'REVIEWING'

    const { error: updateError } = await supabase
      .from('user_topics')
      .update({
        status: nextStatus,
        retention_score: score,
        last_score: score,
        last_reviewed_at: now,
        next_review_at: nextReviewAt,
        review_count: (existingUserTopic?.review_count ?? 0) + 1,
        updated_at: now,
      })
      .eq('user_id', userId)
      .eq('topic_id', topicId)

    if (updateError) throw updateError

    const unlockedTopicIds = await runUnlockChecker(userId)

    res.json({
      score,
      correctCount,
      totalQuestions,
      topicStatus: nextStatus,
      nextReviewAt,
      unlockedTopicIds,
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
