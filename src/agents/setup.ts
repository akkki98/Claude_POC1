/**
 * Setup Subagent
 * Generates detailed lab setup and prerequisites
 */

import { LabGenerationInput, LabSection } from '@/lib/anthropic';

export const generateSetupAgent = async (
  input: LabGenerationInput,
  context: string
): Promise<LabSection> => {
  console.log(`[Setup Agent] Generating setup instructions for ${input.topic}`);

  const prompt = `
You are a lab preparation expert. Create detailed setup instructions for a hands-on lab.

Context:
- Topic: ${input.topic}
- Audience Level: ${input.audience}
- Duration: ${input.duration} minutes

Requirements:
- List all prerequisites (tools, accounts, installations)
- Provide step-by-step setup instructions
- Include time estimates for each step
- Add verification steps to confirm setup completion
- Note any system requirements (OS, memory, storage)
- Provide links to documentation where relevant

Make setup instructions clear and beginner-friendly for the ${input.audience} audience.`;

  const client = await import('@/lib/anthropic').then((m) =>
    m.createAnthropicClient()
  );

  const message = await client.messages.create({
    model: process.env.LAB_GENERATION_MODEL || 'claude-opus-4-8',
    max_tokens: 2500,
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
    title: 'Lab Setup Instructions',
    content: content.text,
  };
};
