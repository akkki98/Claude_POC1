import Anthropic from '@anthropic-ai/sdk';

export const createAnthropicClient = () => {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY environment variable is not set');
  }

  return new Anthropic({
    apiKey,
  });
};

export interface LabGenerationInput {
  topic: string;
  audience: string;
  duration: number; // in minutes
}

export interface LabSection {
  title: string;
  content: string;
}

export interface GeneratedLab {
  topic: string;
  audience: string;
  duration: number;
  sections: {
    objectives: LabSection;
    architecture: LabSection;
    setup: LabSection;
    instructions: LabSection;
    validation: LabSection;
    troubleshooting: LabSection;
    cleanup: LabSection;
    quiz: LabSection;
  };
  generatedAt: string;
}

export const generateLabContent = async (
  section: string,
  context: LabGenerationInput,
  previousContent?: string
): Promise<string> => {
  const client = createAnthropicClient();

  const sectionPrompts: Record<string, string> = {
    objectives: `Generate clear, measurable learning objectives for a ${context.audience}-level lab on "${context.topic}" with ${context.duration} minutes duration. Format as a numbered list.`,

    architecture: `Create an architecture overview for a ${context.audience}-level "${context.topic}" lab. Include system components, their interactions, and deployment topology. Format clearly with sections.`,

    setup: `Provide detailed lab setup instructions for "${context.topic}" at ${context.audience} level. Include prerequisites, resource requirements, and initial configuration steps for ${context.duration} minutes.`,

    instructions: `Create hands-on step-by-step instructions for a ${context.audience} level "${context.topic}" lab (${context.duration} minutes). Each step should be clear and actionable with expected outcomes.`,

    validation: `Generate validation steps to verify successful completion of the "${context.topic}" lab. Include checks for each major objective and success criteria.`,

    troubleshooting: `Create a troubleshooting guide for common issues in a "${context.topic}" lab. List problems, causes, and solutions in Q&A format.`,

    cleanup: `Provide cleanup and teardown instructions for the "${context.topic}" lab. Include removing resources, reverting configurations, and verification steps.`,

    quiz: `Create a 10-question quiz to assess understanding of "${context.topic}" concepts covered in a ${context.audience}-level lab. Include answer key with brief explanations.`,
  };

  const prompt = sectionPrompts[section] || sectionPrompts.objectives;
  const contextNote = previousContent
    ? `\n\nPrevious content for context:\n${previousContent.substring(0, 1000)}`
    : '';

  const message = await client.messages.create({
    model: process.env.LAB_GENERATION_MODEL || 'claude-opus-4-8',
    max_tokens: parseInt(process.env.MAX_TOKENS || '4096'),
    messages: [
      {
        role: 'user',
        content: prompt + contextNote,
      },
    ],
  });

  const content = message.content[0];
  if (content.type === 'text') {
    return content.text;
  }

  throw new Error('Unexpected response type from Claude API');
};
