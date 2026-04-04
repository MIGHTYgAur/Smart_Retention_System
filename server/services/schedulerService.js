export function scheduleNextReview(score) {
  const today = new Date()
  const nextReview = new Date()

  if (score === 0) {
    nextReview.setDate(today.getDate() + 1)  // forced tomorrow
  } else if (score > 80) {
    nextReview.setDate(today.getDate() + 7)
  } else if (score >= 50) {
    nextReview.setDate(today.getDate() + 3)
  } else {
    nextReview.setDate(today.getDate() + 1)
  }

  return nextReview.toISOString()
}