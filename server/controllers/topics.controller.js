import { supabase } from '../supabase.js'
import { recalculateRetention } from '../services/retentionService.js'
import { runUnlockChecker } from '../services/unlockTopicService.js'
import { calculatePriority, getTopicLabel } from '../services/priorityService.js'

export async function getTopics(req, res) {
  try {
    const { userId } = req.params

    await recalculateRetention(userId)
    await runUnlockChecker(userId)

    const { data, error } = await supabase
      .from('user_topics')
      .select('*, topics(*)')
      .eq('user_id', userId)

    if (error) throw error

    const enriched = (data ?? []).map((userTopic) => ({
      ...userTopic,
      priority: calculatePriority(userTopic, userTopic.topics),
      label: getTopicLabel(userTopic),
    }))

    enriched.sort((a, b) => b.priority - a.priority)

    res.json(enriched)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

export async function getQuestions(req, res) {
  try {
    const { topicId } = req.params
    const { userId } = req.query

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' })
    }

    const { data: userTopic, error: userTopicError } = await supabase
      .from('user_topics')
      .select('last_pool_index, status')
      .eq('user_id', userId)
      .eq('topic_id', topicId)
      .maybeSingle()

    if (userTopicError) throw userTopicError
    if (!userTopic) {
      return res.status(404).json({ error: 'Topic progress not found for this user' })
    }
    if (userTopic.status === 'LOCKED') {
      return res.status(403).json({ error: 'Topic is locked for this user' })
    }

    const lastIndex = userTopic?.last_pool_index ?? 0

    const { data: questions, error } = await supabase
      .from('questions')
      .select('id, question_text, option_a, option_b, option_c, option_d, pool_index')
      .eq('topic_id', topicId)
      .order('pool_index', { ascending: true })

    if (error) throw error
    if (!questions || questions.length === 0) {
      return res.json([])
    }

    const total = questions.length
    const questionCount = Math.min(3, total)
    const rotated = []

    for (let index = 0; index < questionCount; index += 1) {
      rotated.push(questions[(lastIndex + index) % total])
    }

    const newIndex = (lastIndex + questionCount) % total
    await supabase
      .from('user_topics')
      .update({ last_pool_index: newIndex })
      .eq('user_id', userId)
      .eq('topic_id', topicId)

    res.json(rotated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

export async function startTopic(req, res) {
  try {
    const { userId, topicId } = req.body

    if (!userId || !topicId) {
      return res.status(400).json({ error: 'userId and topicId are required' })
    }

    const { data: userTopic, error: userTopicError } = await supabase
      .from('user_topics')
      .select('status')
      .eq('user_id', userId)
      .eq('topic_id', topicId)
      .maybeSingle()

    if (userTopicError) throw userTopicError
    if (!userTopic) {
      return res.status(404).json({ error: 'Topic progress not found for this user' })
    }
    if (userTopic.status === 'LOCKED') {
      return res.status(403).json({ error: 'Topic is locked for this user' })
    }

    const { error } = await supabase
      .from('user_topics')
      .update({ updated_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('topic_id', topicId)

    if (error) throw error

    res.json({ message: 'Topic started', status: userTopic.status })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
