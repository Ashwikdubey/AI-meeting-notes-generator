import { GoogleGenerativeAI } from '@google/generative-ai'
import { extractPlainText } from './utils'

function getClient(apiKey: string): GoogleGenerativeAI {
  return new GoogleGenerativeAI(apiKey)
}

async function generate(apiKey: string, prompt: string): Promise<string> {
  if (!apiKey) throw new Error('Gemini API key is not set. Please add your key in Settings.')

  const genAI = getClient(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
  const result = await model.generateContent(prompt)
  const response = await result.response
  return response.text()
}

export async function improveWriting(content: string, apiKey: string): Promise<string> {
  const plain = extractPlainText(content)
  if (!plain.trim()) throw new Error('No content to improve. Please write some text first.')

  const prompt = `You are a professional writing assistant specializing in meeting notes.
Improve the following meeting notes to be clearer, more concise, and better structured.
Keep all original information intact but improve readability, grammar, and professional tone.
Return only the improved text in plain format (no markdown formatting, no explanation).

Text to improve:
${plain}`

  return generate(apiKey, prompt)
}

export async function summarize(content: string, apiKey: string): Promise<string> {
  const plain = extractPlainText(content)
  if (!plain.trim()) throw new Error('No content to summarize. Please write some text first.')

  const prompt = `You are an expert meeting facilitator. Create a concise executive summary of these meeting notes.

Format your response EXACTLY as:
## Summary
[2-3 sentence overview]

## Key Points
• [point 1]
• [point 2]
• [point 3]

## Decisions Made
• [decision 1] (or "None documented" if none)

## Next Steps
• [next step 1] (or "None documented" if none)

Meeting notes:
${plain}`

  return generate(apiKey, prompt)
}

export async function generateActionItems(content: string, apiKey: string): Promise<string> {
  const plain = extractPlainText(content)
  if (!plain.trim()) throw new Error('No content to process. Please write some text first.')

  const prompt = `You are a project manager extracting action items from meeting notes.
Extract ALL action items, tasks, and follow-ups from the meeting notes below.

Format your response EXACTLY as:
## Action Items

For each item use this format:
☐ **[Task]** — Owner: [person or "Unassigned"] | Due: [date or "Not specified"]

If no action items are found, write "No action items identified in these notes."

Meeting notes:
${plain}`

  return generate(apiKey, prompt)
}
