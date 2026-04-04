const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL
  || import.meta.env.VITE_BACKEND_URL
  || 'http://localhost:3000'
).replace(/\/$/, '')

function getDecayRateFromDifficulty(difficulty) {
  const normalizedDifficulty = Number(difficulty)

  if (!Number.isFinite(normalizedDifficulty) || normalizedDifficulty <= 0) {
    return 0.5
  }

  return 0.5 * (2 ** (normalizedDifficulty - 1))
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  })

  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    const message = typeof payload === 'string'
      ? payload
      : payload?.error || payload?.message || 'Request failed'

    throw new Error(message)
  }

  return payload
}

function normalizeTopic(item) {
  const topic = item.topics ?? {}
  const status = item.status ?? 'LOCKED'
  const retentionScore = Number(item.retention_score ?? 0)
  const orderIndex = Number(topic.order_index ?? Number.MAX_SAFE_INTEGER)

  return {
    id: item.topic_id ?? topic.id,
    topicId: item.topic_id ?? topic.id,
    name: topic.name ?? 'Untitled topic',
    summary: topic.summary ?? 'No summary available yet.',
    difficulty: topic.difficulty ?? 1,
    orderIndex,
    decayRate: getDecayRateFromDifficulty(topic.difficulty),
    priority: item.priority ?? 0,
    label: item.label ?? status,
    status,
    retentionScore,
    lastScore: Number(item.last_score ?? 0),
    reviewCount: Number(item.review_count ?? 0),
    nextReviewAt: item.next_review_at ?? null,
    lastReviewedAt: item.last_reviewed_at ?? null,
    userTopic: {
      ...item,
      status,
      retention_score: retentionScore,
      last_score: Number(item.last_score ?? 0),
      review_count: Number(item.review_count ?? 0),
      next_review_at: item.next_review_at ?? null,
      last_reviewed_at: item.last_reviewed_at ?? null,
    },
  }
}

export const api = {
  login(email, password) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },

  signup({ name, email, password }) {
    return request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })
  },

  async getTopicsData(userId) {
    const payload = await request(`/topics/${userId}`)
    return Array.isArray(payload)
      ? payload
        .map(normalizeTopic)
        .sort((firstTopic, secondTopic) => firstTopic.orderIndex - secondTopic.orderIndex)
      : []
  },

  getQuestionsByTopic(topicId, userId) {
    const query = new URLSearchParams({ userId })
    return request(`/topics/${topicId}/questions?${query.toString()}`)
  },

  startTopic(userId, topicId) {
    return request('/topics/start', {
      method: 'POST',
      body: JSON.stringify({ userId, topicId }),
    })
  },

  submitTopicMCQ(userId, topicId, answers) {
    return request('/attempts/submit', {
      method: 'POST',
      body: JSON.stringify({ userId, topicId, answers }),
    })
  },
}
