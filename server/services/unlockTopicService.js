import { supabase } from '../supabase.js'

export async function runUnlockChecker(userId) {
  // fetch all locked topics for user
  const { data: lockedTopics, error } = await supabase
    .from('user_topics')
    .select('topic_id')
    .eq('user_id', userId)
    .eq('status', 'LOCKED')

  if (error) throw error
  if (!lockedTopics.length) return []

  const unlockedTopics = []

  for (const lt of lockedTopics) {
    const canUnlock = await checkPrerequisites(userId, lt.topic_id)
    if (canUnlock) {
      await supabase
        .from('user_topics')
        .update({ status: 'UNLOCKED', updated_at: new Date().toISOString() })
        .eq('user_id', userId)
        .eq('topic_id', lt.topic_id)

      unlockedTopics.push(lt.topic_id)
    }
  }

  // re-lock topics whose prereq retention dropped below 30
  await runReLockChecker(userId)

  return unlockedTopics
}

async function checkPrerequisites(userId, topicId) {
  // get all prerequisites for this topic
  const { data: prereqs } = await supabase
    .from('topic_prerequisites')
    .select('prerequisite_topic_id')
    .eq('topic_id', topicId)

  // no prerequisites — unlock immediately
  if (!prereqs || prereqs.length === 0) return true

  // check each prerequisite is studied and retention > 30
  for (const prereq of prereqs) {
    const { data: userTopic } = await supabase
      .from('user_topics')
      .select('status, retention_score')
      .eq('user_id', userId)
      .eq('topic_id', prereq.prerequisite_topic_id)
      .single()

    if (!userTopic) return false
    if (userTopic.status === 'LOCKED' || userTopic.status === 'UNLOCKED') return false
    if (userTopic.retention_score < 30) return false
  }

  return true
}

async function runReLockChecker(userId) {
  // fetch all unlocked or studied topics
  const { data: activeTopics } = await supabase
    .from('user_topics')
    .select('topic_id, retention_score, status')
    .eq('user_id', userId)
    .in('status', ['UNLOCKED', 'STUDIED', 'REVIEWING'])

  if (!activeTopics) return

  for (const at of activeTopics) {
    // if retention dropped below 30 check if anything depends on it
    if (at.retention_score < 30 && at.status !== 'UNLOCKED') {
      // find topics that have this as prerequisite
      const { data: dependents } = await supabase
        .from('topic_prerequisites')
        .select('topic_id')
        .eq('prerequisite_topic_id', at.topic_id)

      if (!dependents) continue

      for (const dep of dependents) {
        // re-lock dependent if it hasnt been studied yet
        const { data: depTopic } = await supabase
          .from('user_topics')
          .select('status')
          .eq('user_id', userId)
          .eq('topic_id', dep.topic_id)
          .single()

        if (depTopic && depTopic.status === 'UNLOCKED') {
          await supabase
            .from('user_topics')
            .update({ status: 'LOCKED', updated_at: new Date().toISOString() })
            .eq('user_id', userId)
            .eq('topic_id', dep.topic_id)
        }
      }
    }
  }
}