/**
 * Cleanup Subagent
 * Generates cleanup and teardown procedures for the lab
 */

import { LabGenerationInput, LabSection } from '@/lib/anthropic';

export const generateCleanupAgent = async (
  input: LabGenerationInput,
  context: string
): Promise<LabSection> => {
  console.log(`[Cleanup Agent] Generating cleanup procedures for ${input.topic}`);

  const prompt = `
You are a lab environment manager. Create cleanup and teardown procedures for a hands-on lab.

Context:
- Topic: ${input.topic}
- Audience Level: ${input.audience}
- Duration: ${input.duration} minutes

Requirements:
- Create 6-10 cleanup steps
- Each step should:
  - Clearly describe what to delete/remove
  - Include exact commands or UI steps
  - Specify the order (some steps may need to be done first)
  - Include verification that it was removed
- Organize by resource type (services, databases, storage, configs)
- Include cost optimization notes (if applicable)
- Add warnings for destructive operations
- Provide verification commands to confirm clean state
- Include optional steps for completely removing everything vs partial cleanup

Make cleanup thorough but safe for the ${input.audience} audience.`;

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
    title: 'Lab Cleanup & Teardown',
    content: content.text,
  };
};
