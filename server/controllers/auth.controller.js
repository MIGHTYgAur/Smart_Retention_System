import { supabase } from '../supabase.js'
import { runUnlockChecker } from '../services/unlockTopicService.js'

export async function signup(req, res) {
  try {
    const { email, password, name } = req.body

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email, and password are required' })
    }

    // create user with supabase auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } }
    })

    if (authError) return res.status(400).json({ error: authError.message })

    const userId = authData.user.id

    // fetch all topics
    const { data: topics, error: topicsError } = await supabase
      .from('topics')
      .select('id')

    if (topicsError) throw topicsError

    // initialize all user_topics as LOCKED
    const userTopics = (topics ?? []).map(t => ({
      user_id: userId,
      topic_id: t.id,
      status: 'LOCKED',
      retention_score: 0,
      last_score: 0,
      review_count: 0,
      last_pool_index: 0
    }))

    if (userTopics.length > 0) {
      const { error: insertError } = await supabase.from('user_topics').insert(userTopics)
      if (insertError) throw insertError
    }

    // unlock prereq-free topics immediately
    await runUnlockChecker(userId)

    res.status(201).json({
      message: 'Signup successful',
      user: {
        id: authData.user.id,
        email: authData.user.email,
        name: authData.user.user_metadata?.name ?? name
      },
      session: authData.session
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) return res.status(400).json({ error: error.message })
    res.json({
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name ?? data.user.email?.split('@')[0] ?? 'Learner'
      },
      session: data.session
    })

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
