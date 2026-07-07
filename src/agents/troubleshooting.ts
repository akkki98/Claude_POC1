/**
 * Troubleshooting Subagent
 * Generates common issues and solutions for the lab
 */

import { LabGenerationInput, LabSection } from '@/lib/anthropic';

export const generateTroubleshootingAgent = async (
  input: LabGenerationInput,
  context: string
): Promise<LabSection> => {
  console.log(
    `[Troubleshooting Agent] Generating troubleshooting guide for ${input.topic}`
  );

  const prompt = `
You are a technical support expert. Create a troubleshooting guide for a hands-on lab.

Context:
- Topic: ${input.topic}
- Audience Level: ${input.audience}
- Duration: ${input.duration} minutes

Requirements:
- Document 8-12 common issues that may occur during the lab
- For each issue include:
  - Clear problem description
  - Symptoms/error messages (if applicable)
  - Root causes (why it happens)
  - Step-by-step solution
  - Prevention tips for future
- Organize by severity or lab section
- Include network, permission, and resource-related issues
- Provide diagnostic commands/steps
- Add escalation path for unresolved issues

Format as a FAQ-style troubleshooting guide.`;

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
    title: 'Troubleshooting Guide',
    content: content.text,
  };
};
