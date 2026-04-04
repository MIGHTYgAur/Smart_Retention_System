export function calculatePriority(userTopic, topic) {
  const retention = userTopic.retention_score || 0
  const today = new Date()

  if (userTopic.status === 'UNLOCKED') {
    return 10_000
  }

  let daysUntilDue = 1
  if (userTopic.next_review_at) {
    const due = new Date(userTopic.next_review_at)
    daysUntilDue = Math.max((due - today) / (1000 * 60 * 60 * 24), 0.1)
  }

  const urgency = 1 / daysUntilDue
  const difficultyWeight = { 1: 1.0, 2: 1.5, 3: 2.0 }[topic.difficulty] || 1.0

  return (1 - retention / 100) * urgency * difficultyWeight
}

export function getTopicLabel(userTopic) {
  const retention = userTopic.retention_score || 0
  const today = new Date()
  const due = userTopic.next_review_at ? new Date(userTopic.next_review_at) : null
  const isOverdue = due && due < today
  const dueTomorrow = new Date(today)
  dueTomorrow.setDate(dueTomorrow.getDate() + 1)
  const dueSoon = new Date(today)
  dueSoon.setDate(dueSoon.getDate() + 3)

  if (userTopic.status === 'LOCKED') return 'LOCKED'
  if (userTopic.status === 'UNLOCKED') return 'READY'
  if (retention < 30 || (isOverdue && retention < 50)) return 'CRITICAL'
  if (due && due <= dueTomorrow) return 'DUE_TODAY'
  if (due && due <= dueSoon) return 'UPCOMING'
  return 'FINE'
}
