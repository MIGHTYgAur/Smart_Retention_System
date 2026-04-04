import { supabase } from '../supabase.js'
import { getDecayRateFromDifficulty } from './topicMathService.js'

export async function recalculateRetention(userId) {
  // fetch all studied or reviewing topics for user
  const { data: userTopics, error } = await supabase
    .from('user_topics')
    .select('*, topics(difficulty)')
    .eq('user_id', userId)
    .in('status', ['STUDIED', 'REVIEWING'])

  if (error) throw error
  if (!userTopics.length) return

  const today = new Date()

  for (const ut of userTopics) {
    if (!ut.last_reviewed_at) continue

    const lastReviewed = new Date(ut.last_reviewed_at)
    const daysSince = (today - lastReviewed) / (1000 * 60 * 60 * 24)
    const decayRate = getDecayRateFromDifficulty(ut.topics?.difficulty)

    // core decay formula
    let newRetention = ut.last_score * Math.exp(-decayRate * daysSince)
    newRetention = Math.max(newRetention, 10) // floor at 10

    // check retention floor and override next_review_at if needed
    const retentionFloor = calculateRetentionFloor(ut.last_score, decayRate)
    const floorDate = new Date(lastReviewed)
    floorDate.setDate(floorDate.getDate() + retentionFloor)

    let nextReviewAt = ut.next_review_at ? new Date(ut.next_review_at) : floorDate
    if (Number.isNaN(nextReviewAt.getTime()) || floorDate < nextReviewAt) {
      nextReviewAt = floorDate // override if floor hits before scheduled review
    }

    await supabase
      .from('user_topics')
      .update({
        retention_score: Math.round(newRetention),
        next_review_at: nextReviewAt.toISOString(),
        updated_at: today.toISOString()
      })
      .eq('user_id', userId)
      .eq('topic_id', ut.topic_id)
  }
}

function calculateRetentionFloor(lastScore, decayRate) {
  // days until retention hits 30%
  if (lastScore <= 30) return 0
  return Math.log(lastScore / 30) / decayRate
}
