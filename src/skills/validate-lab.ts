/**
 * Validate Lab Skill
 * Validates generated lab content for completeness and quality
 */

import { GeneratedLab } from '@/lib/anthropic';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  score: number;
}

export const validateLab = (lab: GeneratedLab): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  let score = 100;

  // Check basic structure
  if (!lab.topic || lab.topic.trim().length === 0) {
    errors.push('Lab topic is missing or empty');
    score -= 20;
  }

  if (!lab.audience || lab.audience.trim().length === 0) {
    errors.push('Audience level is missing');
    score -= 15;
  }

  if (lab.duration <= 0 || lab.duration > 480) {
    errors.push('Duration must be between 1 and 480 minutes');
    score -= 15;
  }

  // Check all sections exist
  const requiredSections = [
    'objectives',
    'architecture',
    'setup',
    'instructions',
    'validation',
    'troubleshooting',
    'cleanup',
    'quiz',
  ];

  requiredSections.forEach((section) => {
    const sectionKey = section as keyof typeof lab.sections;
    if (!lab.sections[sectionKey]) {
      errors.push(`Missing ${section} section`);
      score -= 10;
    } else if (!lab.sections[sectionKey].content?.trim()) {
      errors.push(`${section} section is empty`);
      score -= 10;
    }
  });

  // Check content quality
  Object.entries(lab.sections).forEach(([name, section]) => {
    if (section.content) {
      const wordCount = section.content.split(/\s+/).length;

      // Minimum word counts per section
      const minWords: Record<string, number> = {
        objectives: 100,
        architecture: 200,
        setup: 300,
        instructions: 400,
        validation: 150,
        troubleshooting: 300,
        cleanup: 150,
        quiz: 200,
      };

      if (wordCount < (minWords[name] || 100)) {
        warnings.push(
          `${name} section is brief (${wordCount} words, expected ~${minWords[name]}+)`
        );
        score -= 5;
      }
    }
  });

  // Check generated timestamp
  if (!lab.generatedAt) {
    warnings.push('Lab generation timestamp is missing');
    score -= 5;
  } else {
    const generatedDate = new Date(lab.generatedAt);
    if (isNaN(generatedDate.getTime())) {
      errors.push('Invalid generation timestamp');
      score -= 10;
    }
  }

  // Ensure score is between 0 and 100
  score = Math.max(0, Math.min(100, score));

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    score,
  };
};

export const getValidationSummary = (result: ValidationResult): string => {
  const status = result.isValid ? '✓ VALID' : '✗ INVALID';
  const lines = [
    `${status} - Quality Score: ${result.score}/100`,
    '',
  ];

  if (result.errors.length > 0) {
    lines.push('Errors:');
    result.errors.forEach((err) => lines.push(`  • ${err}`));
    lines.push('');
  }

  if (result.warnings.length > 0) {
    lines.push('Warnings:');
    result.warnings.forEach((warn) => lines.push(`  • ${warn}`));
  }

  return lines.join('\n');
};
