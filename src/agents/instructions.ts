/**
 * Instructions Subagent
 * Generates hands-on step-by-step lab instructions
 */

import { LabGenerationInput, LabSection } from '@/lib/anthropic';

export const generateInstructionsAgent = async (
  input: LabGenerationInput,
  context: string
): Promise<LabSection> => {
  console.log(
    `[Instructions Agent] Generating lab instructions for ${input.topic}`
  );

  const prompt = `
You are an expert lab instructor. Create detailed step-by-step instructions for a hands-on lab.

Context:
- Topic: ${input.topic}
- Audience Level: ${input.audience}
- Duration: ${input.duration} minutes

Requirements:
- Create 8-15 clear, numbered steps
- Each step should include:
  - Clear action to perform
  - Expected output/result
  - Time estimate
  - Any commands or code snippets (in code blocks)
- Include screenshots or descriptions of key states
- Add tips and best practices throughout
- Build complexity gradually
- Include checkpoint validations between major sections

Make instructions practical and achievable for ${input.audience} level participants.`;

  const client = await import('@/lib/anthropic').then((m) =>
    m.createAnthropicClient()
  );

  const message = await client.messages.create({
    model: process.env.LAB_GENERATION_MODEL || 'claude-opus-4-8',
    max_tokens: 3500,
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
    title: 'Lab Instructions',
    content: content.text,
  };
};
