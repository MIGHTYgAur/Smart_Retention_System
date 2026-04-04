import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle, ExternalLink } from 'lucide-react'
import { useAppContext } from '../store/appContext'
import Navigation from '../components/Navigation'
import { api } from '../api/mockApi'

const TopicContent = () => {
  const { id } = useParams()
  const { user, topics, submitMCQ } = useAppContext()
  const navigate = useNavigate()
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const topic = topics.find((item) => item.id === id)

  useEffect(() => {
    if (!user?.id || !topic) return

    const loadQuestions = async () => {
      try {
        setError('')
        const nextQuestions = await api.getQuestionsByTopic(id, user.id)
        setQuestions(nextQuestions)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load questions')
      } finally {
        setLoading(false)
      }
    }

    if (topic.status === 'LOCKED') {
      navigate('/dashboard')
      return
    }
    loadQuestions()
  }, [id, navigate, topic, user?.id])

  if (loading || !topic) {
    return <div style={{ padding: '48px', textAlign: 'center' }}>Loading Topic Data...</div>
  }

  const handleSelect = (questionId, optionKey) => {
    if (result) return
    setAnswers({ ...answers, [questionId]: optionKey })
  }

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      window.alert('Please answer all questions before submitting.')
      return
    }

    setSubmitting(true)

    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOption]) => ({
        questionId,
        selectedOption,
      }))

      const submissionResult = await submitMCQ(topic.id, formattedAnswers)
      setResult(submissionResult)
      setError('')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to submit answers'
      setError(message)
      window.alert(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navigation />

      <main style={{ flex: 1, padding: '24px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <div style={{ marginBottom: '32px' }}>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-outline"
            style={{ marginBottom: '24px', padding: '6px 12px', fontSize: '0.9rem' }}
          >
            Back to Pathways
          </button>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '8px' }} className="title-gradient animate-fade-in">{topic.name}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>{topic.summary}</p>
        </div>

        <section className="glass-panel animate-fade-in delay-100" style={{ padding: '32px', marginBottom: '32px' }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ExternalLink /> Resources
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <a href="https://www.geeksforgeeks.org/operating-systems/" target="_blank" rel="noreferrer" style={{ display: 'block', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', color: 'var(--primary)', textDecoration: 'none', borderLeft: '3px solid var(--primary)' }}>
              GeeksForGeeks - Operating Systems Fundamentals
            </a>
            <a href="https://www.studytonight.com/operating-system/" target="_blank" rel="noreferrer" style={{ display: 'block', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', color: 'var(--primary)', textDecoration: 'none', borderLeft: '3px solid var(--primary)' }}>
              StudyTonight - {topic.name} Deep Dive
            </a>
          </div>
        </section>

        <section className="glass-panel animate-fade-in delay-200" style={{ padding: '32px' }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '24px' }}>Knowledge Validation</h3>

          {error ? (
            <p style={{ color: 'var(--accent-critical)', marginBottom: '16px' }}>{error}</p>
          ) : null}

          {questions.length === 0 ? (
            <p>No questions available for this topic.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              {questions.map((question, questionIndex) => (
                <div key={question.id}>
                  <p style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '16px' }}>{questionIndex + 1}. {question.question_text}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {['a', 'b', 'c', 'd'].map((optionKey) => {
                      const textKey = `option_${optionKey}`
                      const isSelected = answers[question.id] === optionKey

                      let background = 'rgba(255,255,255,0.05)'
                      let border = '1px solid var(--glass-border)'

                      if (isSelected) {
                        background = 'rgba(139, 92, 246, 0.15)'
                        border = '1px solid var(--primary)'
                      }

                      return (
                        <button
                          key={optionKey}
                          className="btn"
                          onClick={() => handleSelect(question.id, optionKey)}
                          disabled={Boolean(result)}
                          style={{
                            background,
                            border,
                            color: 'var(--text-main)',
                            justifyContent: 'flex-start',
                            borderRadius: '12px',
                            padding: '16px',
                            textAlign: 'left',
                          }}
                        >
                          <span style={{ textTransform: 'uppercase', marginRight: '16px', fontWeight: 'bold' }}>{optionKey}.</span>
                          {question[textKey]}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}

              {!result ? (
                <button
                  className="btn btn-primary"
                  onClick={handleSubmit}
                  disabled={submitting}
                  style={{ alignSelf: 'flex-start', marginTop: '16px', padding: '16px 40px' }}
                >
                  <CheckCircle size={20} /> {submitting ? 'Submitting...' : 'Submit Answers'}
                </button>
              ) : (
                <div style={{ marginTop: '24px', padding: '24px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '12px' }}>
                  <h4 style={{ fontSize: '1.2rem', marginBottom: '8px', color: 'var(--accent-unlocked)' }}>Results Submitted!</h4>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Score: {result.score}% ({result.correctCount}/{result.totalQuestions}) | Next review: {result.nextReviewAt ? new Date(result.nextReviewAt).toLocaleString() : 'Not scheduled'}
                  </p>
                  <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
                    Return to Dashboard
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default TopicContent
