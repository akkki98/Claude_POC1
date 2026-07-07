/**
 * Architecture Subagent
 * Creates architecture diagrams and component descriptions for the lab
 */

import { LabGenerationInput, LabSection } from '@/lib/anthropic';

export const generateArchitectureAgent = async (
  input: LabGenerationInput,
  context: string
): Promise<LabSection> => {
  console.log(`[Architecture Agent] Generating architecture for ${input.topic}`);

  const prompt = `
You are a solutions architect. Create an architecture overview for a hands-on lab.

Context:
- Topic: ${input.topic}
- Audience Level: ${input.audience}
- Duration: ${input.duration} minutes
${context ? `\n- Previous objectives:\n${context.substring(0, 500)}` : ''}

Requirements:
- Describe main system components (e.g., services, databases, APIs)
- Explain how components interact
- Include resource requirements
- Note any external dependencies
- Format with clear sections and bullet points

Provide a technical but accessible architecture overview suitable for the ${input.audience} audience.`;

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
    title: 'Architecture Overview',
    content: content.text,
  };
};
