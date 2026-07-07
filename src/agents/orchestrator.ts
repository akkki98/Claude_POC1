/**
 * Orchestrator Agent
 * Coordinates the generation of complete lab content by delegating to specialized subagents
 */

import { LabGenerationInput, GeneratedLab } from '@/lib/anthropic';
import { generateObjectivesAgent } from './objectives';
import { generateArchitectureAgent } from './architecture';
import { generateSetupAgent } from './setup';
import { generateInstructionsAgent } from './instructions';
import { generateValidationAgent } from './validation';
import { generateTroubleshootingAgent } from './troubleshooting';
import { generateCleanupAgent } from './cleanup';
import { generateQuizAgent } from './quiz';

export const orchestrateLabGeneration = async (
  input: LabGenerationInput
): Promise<GeneratedLab> => {
  console.log(`[Orchestrator] Starting lab generation for: ${input.topic}`);

  // Generate sections in sequence, using previous content for context
  let previousContent = '';

  const objectives = await generateObjectivesAgent(input, previousContent);
  previousContent = objectives.content;

  const architecture = await generateArchitectureAgent(input, previousContent);
  previousContent = architecture.content;

  const setup = await generateSetupAgent(input, previousContent);
  previousContent = setup.content;

  const instructions = await generateInstructionsAgent(input, previousContent);
  previousContent = instructions.content;

  const validation = await generateValidationAgent(input, previousContent);
  previousContent = validation.content;

  const troubleshooting = await generateTroubleshootingAgent(
    input,
    previousContent
  );
  previousContent = troubleshooting.content;

  const cleanup = await generateCleanupAgent(input, previousContent);
  previousContent = cleanup.content;

  const quiz = await generateQuizAgent(input, previousContent);

  console.log(`[Orchestrator] Lab generation completed`);

  return {
    topic: input.topic,
    audience: input.audience,
    duration: input.duration,
    sections: {
      objectives,
      architecture,
      setup,
      instructions,
      validation,
      troubleshooting,
      cleanup,
      quiz,
    },
    generatedAt: new Date().toISOString(),
  };
};
