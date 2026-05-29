import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export const flashModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash-lite',
  generationConfig: { maxOutputTokens: 1000, temperature: 0.7 },
})

export const proModel = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash-lite',
  generationConfig: { maxOutputTokens: 2000, temperature: 0.8 },
})
