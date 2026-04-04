import express from 'express'
import {
    getTopics,
    getQuestions,
    startTopic
} from '../controllers/topics.controller.js'

const router = express.Router()

router.get('/:userId', getTopics)
router.get('/:topicId/questions', getQuestions)
router.post('/start', startTopic)

export default router
