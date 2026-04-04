import express from 'express'
import { submitAttempt } from '../controllers/attempts.controller.js'

const router = express.Router()

router.post('/submit', submitAttempt)

export default router
