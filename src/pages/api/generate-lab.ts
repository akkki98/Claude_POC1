/**
 * API Route: POST /api/generate-lab
 * Generates a complete lab based on input parameters
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { orchestrateLabGeneration } from '@/agents/orchestrator';
import { validateLab } from '@/skills/validate-lab';
import { allocateLabTime } from '@/skills/timing-allocator';
import { LabGenerationInput, GeneratedLab } from '@/lib/anthropic';

interface GenerateLabRequest {
  topic: string;
  audience: string;
  duration: number;
}

interface GenerateLabResponse {
  success: boolean;
  lab?: GeneratedLab;
  timing?: ReturnType<typeof allocateLabTime>;
  validation?: {
    isValid: boolean;
    score: number;
    errors: string[];
    warnings: string[];
  };
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GenerateLabResponse>
) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { topic, audience, duration } = req.body as GenerateLabRequest;

    // Validate input
    if (!topic || !audience || !duration) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: topic, audience, duration',
      });
    }

    if (duration < 30 || duration > 480) {
      return res.status(400).json({
        success: false,
        error: 'Duration must be between 30 and 480 minutes',
      });
    }

    // Generate lab
    const input: LabGenerationInput = {
      topic,
      audience,
      duration,
    };

    console.log(`[API] Generating lab: ${topic} for ${audience} (${duration}min)`);

    const lab = await orchestrateLabGeneration(input);

    // Validate generated lab
    const validation = validateLab(lab);

    // Allocate timing
    const timing = allocateLabTime(duration, audience);

    res.status(200).json({
      success: true,
      lab,
      timing,
      validation: {
        isValid: validation.isValid,
        score: validation.score,
        errors: validation.errors,
        warnings: validation.warnings,
      },
    });
  } catch (error) {
    console.error('[API] Lab generation error:', error);

    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';

    res.status(500).json({
      success: false,
      error: `Failed to generate lab: ${message}`,
    });
  }
}
