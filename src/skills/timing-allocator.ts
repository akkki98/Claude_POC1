/**
 * Timing Allocator Skill
 * Allocates lab time across sections based on complexity and duration
 */

export interface TimingAllocation {
  setup: number;
  objectives: number;
  architecture: number;
  instructions: number;
  validation: number;
  troubleshooting: number;
  cleanup: number;
  total: number;
}

export const allocateLabTime = (
  totalMinutes: number,
  audience: string
): TimingAllocation => {
  // Base percentages for different sections
  const baseAllocation: Record<string, number> = {
    setup: 0.15,
    objectives: 0.05,
    architecture: 0.1,
    instructions: 0.45,
    validation: 0.1,
    troubleshooting: 0.1,
    cleanup: 0.05,
  };

  // Adjust allocation based on audience level
  let allocation = { ...baseAllocation };

  switch (audience.toLowerCase()) {
    case 'beginner':
    case 'basic':
      // More time for setup and less complex hands-on
      allocation.setup = 0.2;
      allocation.instructions = 0.4;
      allocation.architecture = 0.05;
      break;
    case 'advanced':
    case 'expert':
      // Less setup time, more complex instructions
      allocation.setup = 0.1;
      allocation.instructions = 0.55;
      allocation.architecture = 0.15;
      break;
    case 'intermediate':
    default:
      // Balanced approach (already set above)
      break;
  }

  // Normalize to ensure total is 1.0
  const total = Object.values(allocation).reduce((a, b) => a + b, 0);
  Object.keys(allocation).forEach((key) => {
    allocation[key] = allocation[key] / total;
  });

  return {
    setup: Math.round(totalMinutes * allocation.setup),
    objectives: Math.round(totalMinutes * allocation.objectives),
    architecture: Math.round(totalMinutes * allocation.architecture),
    instructions: Math.round(totalMinutes * allocation.instructions),
    validation: Math.round(totalMinutes * allocation.validation),
    troubleshooting: Math.round(totalMinutes * allocation.troubleshooting),
    cleanup: Math.round(totalMinutes * allocation.cleanup),
    total: totalMinutes,
  };
};

export const getTimingGuidance = (allocation: TimingAllocation): string => {
  return `
Lab Timing Allocation (${allocation.total} minutes total):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Setup:          ${allocation.setup.toString().padStart(3)} min (${((allocation.setup / allocation.total) * 100).toFixed(0)}%)
• Objectives:     ${allocation.objectives.toString().padStart(3)} min (${((allocation.objectives / allocation.total) * 100).toFixed(0)}%)
• Architecture:   ${allocation.architecture.toString().padStart(3)} min (${((allocation.architecture / allocation.total) * 100).toFixed(0)}%)
• Instructions:   ${allocation.instructions.toString().padStart(3)} min (${((allocation.instructions / allocation.total) * 100).toFixed(0)}%)
• Validation:     ${allocation.validation.toString().padStart(3)} min (${((allocation.validation / allocation.total) * 100).toFixed(0)}%)
• Troubleshooting:${allocation.troubleshooting.toString().padStart(3)} min (${((allocation.troubleshooting / allocation.total) * 100).toFixed(0)}%)
• Cleanup:        ${allocation.cleanup.toString().padStart(3)} min (${((allocation.cleanup / allocation.total) * 100).toFixed(0)}%)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Total:          ${allocation.total.toString().padStart(3)} min (100%)
  `;
};
