/**
 * Validation Subagent
 * Generates validation and success criteria for the lab
 */

import { LabGenerationInput, LabSection } from '@/lib/anthropic';

export const generateValidationAgent = async (
  input: LabGenerationInput,
  context: string
): Promise<LabSection> => {
  console.log(`[Validation Agent] Generating validation steps for ${input.topic}`);

  const prompt = `
You are a QA expert. Create validation criteria and success checks for a hands-on lab.

Context:
- Topic: ${input.topic}
- Audience Level: ${input.audience}
- Duration: ${input.duration} minutes

Requirements:
- Create 5-8 validation checks
- Each check should:
  - Be observable and measurable
  - Include exact commands or methods to verify
  - Show expected successful output
  - Include what to look for to confirm success
- Organize by checkpoint (beginning, middle, end)
- Include both automated checks (if applicable) and manual verification
- Provide clear pass/fail criteria

Format as a checklist that lab participants can use to verify their progress.`;

  const client = await import('@/lib/anthropic').then((m) =>
    m.createAnthropicClient()
  );

  const message = await client.messages.create({
    model: process.env.LAB_GENERATION_MODEL || 'claude-opus-4-8',
    max_tokens: 2000,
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
    title: 'Validation & Success Criteria',
    content: content.text,
  };
};
