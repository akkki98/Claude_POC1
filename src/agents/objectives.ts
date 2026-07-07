/**
 * Objectives Subagent
 * Generates clear, measurable learning objectives for the lab
 */

import { LabGenerationInput, LabSection, generateLabContent } from '@/lib/anthropic';

export const generateObjectivesAgent = async (
  input: LabGenerationInput,
  context: string
): Promise<LabSection> => {
  console.log(`[Objectives Agent] Generating objectives for ${input.topic}`);

  const prompt = `
You are an expert instructional designer. Create 4-6 clear, measurable learning objectives for a hands-on lab.

Context:
- Topic: ${input.topic}
- Audience Level: ${input.audience}
- Duration: ${input.duration} minutes

Requirements:
- Use action verbs (create, deploy, configure, troubleshoot, etc.)
- Make each objective specific and measurable
- Ensure they are achievable within the time frame
- Format as a numbered list with each objective on a new line

Generate ONLY the objectives list, no additional text.`;

  const client = await import('@/lib/anthropic').then((m) =>
    m.createAnthropicClient()
  );

  const message = await client.messages.create({
    model: process.env.LAB_GENERATION_MODEL || 'claude-opus-4-8',
    max_tokens: 1000,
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
    title: 'Learning Objectives',
    content: content.text,
  };
};
