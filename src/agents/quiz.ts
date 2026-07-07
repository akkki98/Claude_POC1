/**
 * Quiz Subagent
 * Generates assessment quiz questions for the lab
 */

import { LabGenerationInput, LabSection } from '@/lib/anthropic';

export const generateQuizAgent = async (
  input: LabGenerationInput,
  context: string
): Promise<LabSection> => {
  console.log(`[Quiz Agent] Generating quiz for ${input.topic}`);

  const prompt = `
You are an instructional assessment expert. Create a quiz to assess learning outcomes.

Context:
- Topic: ${input.topic}
- Audience Level: ${input.audience}
- Duration: ${input.duration} minutes

Requirements:
- Create 10 multiple-choice questions
- Questions should:
  - Cover key concepts from the lab
  - Vary in difficulty (mix of recall and application)
  - Have 4 answer options (A, B, C, D)
  - Be clearly worded and unambiguous
  - Assess understanding, not memorization
- Include answer key with brief explanations
- Add difficulty level for each question (Beginner/Intermediate/Advanced)
- Organize by learning objective

Format as:

Question 1: [question text]
A) [option]
B) [option]
C) [option]
D) [option]

Answer: [letter]
Explanation: [brief explanation]
Difficulty: [Beginner/Intermediate/Advanced]

[repeat for all 10 questions]`;

  const client = await import('@/lib/anthropic').then((m) =>
    m.createAnthropicClient()
  );

  const message = await client.messages.create({
    model: process.env.LAB_GENERATION_MODEL || 'claude-opus-4-8',
    max_tokens: 3000,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type');
  }

  return {
    title: 'Assessment Quiz',
    content: content.text,
  };
};
