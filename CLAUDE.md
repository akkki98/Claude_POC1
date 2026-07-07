# Claude Integration Documentation

Complete guide to Claude API usage, subagents, and skills in the Lab Generator.

## Quick Reference

### API Key Setup
```bash
# 1. Get free API key from https://console.anthropic.com
# 2. Create .env.local file
# 3. Add: ANTHROPIC_API_KEY=sk-ant-your-key-here
# 4. npm run dev
```

### Models Used
- **Primary Model**: `claude-opus-4-8`
- **Alternative**: `claude-opus-4-7` (if needed)
- **Fast Mode**: Use `claude-opus-4-8` for best balance of speed and quality

### Token Limits
- Per request: 4,096 tokens max output
- Per lab: ~270,000 total tokens
- Cost per lab: ~$0.70-$1.00

## Subagent Specifications

### 1. Objectives Agent
```typescript
// File: src/agents/objectives.ts
Input: topic, audience, duration
Output: 4-6 learning objectives
Tokens: ~1,000
Role: Instructional designer
```

**Prompt Pattern**: Specifies action verbs, measurability, achievability

### 2. Architecture Agent
```typescript
// File: src/agents/architecture.ts
Input: topic, audience, duration, objectives_context
Output: System architecture, components, topology
Tokens: ~2,000
Role: Solutions architect
```

**Prompt Pattern**: Requests technical architecture with accessibility for audience level

### 3. Setup Agent
```typescript
// File: src/agents/setup.ts
Input: topic, audience, duration, architecture_context
Output: Prerequisites, installation, verification steps
Tokens: ~2,500
Role: DevOps/Infrastructure specialist
```

**Prompt Pattern**: Emphasizes step-by-step with time estimates and verification

### 4. Instructions Agent
```typescript
// File: src/agents/instructions.ts
Input: topic, audience, duration, setup_context
Output: 8-15 hands-on steps with code snippets
Tokens: ~3,500
Role: Technical trainer
```

**Prompt Pattern**: Action-oriented, includes expected outputs and code blocks

### 5. Validation Agent
```typescript
// File: src/agents/validation.ts
Input: topic, audience, duration, instructions_context
Output: 5-8 success criteria with exact verification commands
Tokens: ~2,000
Role: QA/Testing specialist
```

**Prompt Pattern**: Measurable criteria, exact verification methods, pass/fail indicators

### 6. Troubleshooting Agent
```typescript
// File: src/agents/troubleshooting.ts
Input: topic, audience, duration, full_context
Output: 8-12 common issues with solutions
Tokens: ~3,000
Role: Technical support specialist
```

**Prompt Pattern**: FAQ format, diagnostic commands, prevention tips

### 7. Cleanup Agent
```typescript
// File: src/agents/cleanup.ts
Input: topic, audience, duration, full_context
Output: 6-10 ordered cleanup steps
Tokens: ~2,500
Role: Infrastructure cleanup specialist
```

**Prompt Pattern**: Safety-first, ordered steps, verification, full vs partial options

### 8. Quiz Agent
```typescript
// File: src/agents/quiz.ts
Input: topic, audience, duration, full_context
Output: 10 multiple-choice questions with answers
Tokens: ~3,000
Role: Assessment specialist
```

**Prompt Pattern**: Exact format specification, difficulty levels, answer explanations

## Claude Skills

### Export Skill
```typescript
// File: src/skills/export-lab.ts
Functions:
- exportLabAsMarkdown()     → UTF-8 markdown
- exportLabAsHtml()         → Standalone HTML
- exportLabAsJson()         → Pretty JSON
- exportLab()               → Generic dispatcher
```

### Validation Skill
```typescript
// File: src/skills/validate-lab.ts
Functions:
- validateLab()             → Quality scoring
- getValidationSummary()    → Human-readable report

Quality Checks:
- Structure validation      (-10 to -20 per error)
- Completeness check        (-5 per warning)
- Content quality           (-5 per thin section)
- Metadata validation       (-10 per issue)
```

### Timing Allocator Skill
```typescript
// File: src/skills/timing-allocator.ts
Functions:
- allocateLabTime()         → Time distribution
- getTimingGuidance()       → Formatted output

Allocation:
- Beginner:  Setup 20%, Instructions 40%
- Intermediate: Setup 15%, Instructions 45%
- Advanced: Setup 10%, Instructions 55%
```

## Usage Patterns

### Pattern 1: Basic Generation
```typescript
import { orchestrateLabGeneration } from '@/agents/orchestrator';

const lab = await orchestrateLabGeneration({
  topic: 'Azure Functions',
  audience: 'Intermediate',
  duration: 90,
});
```

### Pattern 2: With Validation
```typescript
import { validateLab } from '@/skills/validate-lab';
import { orchestrateLabGeneration } from '@/agents/orchestrator';

const lab = await orchestrateLabGeneration(input);
const validation = validateLab(lab);

if (!validation.isValid) {
  console.log('Errors:', validation.errors);
  console.log('Score:', validation.score);
}
```

### Pattern 3: With Timing
```typescript
import { allocateLabTime } from '@/skills/timing-allocator';

const timing = allocateLabTime(90, 'Intermediate');
console.log(`Instructions: ${timing.instructions} minutes`);
```

### Pattern 4: Export
```typescript
import { exportLab } from '@/skills/export-lab';

const content = exportLab(lab, { format: 'markdown' });
// Save to file or download
```

## Prompt Engineering

### Key Principles Used

1. **Role Assignment**
   - "You are a solutions architect..."
   - "You are an instructional designer..."
   - Makes Claude adopt domain expertise

2. **Explicit Structure**
   - "Format as a numbered list..."
   - "Organize by sections..."
   - Guides output format

3. **Context Passing**
   - Previous content provided as background
   - Ensures consistency across sections
   - Later agents reference earlier ones

4. **Audience Tailoring**
   - "suitable for ${audience} level"
   - "Make it accessible for beginners"
   - Adjusts complexity

5. **Measurability**
   - "Clear, measurable objectives..."
   - "Observable and testable..."
   - Ensures actionability

### Example Prompts

**Objectives Prompt** (simplified):
```
You are an expert instructional designer. Create 4-6 clear, 
measurable learning objectives for a hands-on lab.

Context:
- Topic: ${topic}
- Audience Level: ${audience}
- Duration: ${duration} minutes

Requirements:
- Use action verbs (create, deploy, configure, etc.)
- Make each objective specific and measurable
- Ensure they are achievable within the time frame

Generate ONLY the objectives list, no additional text.
```

**Architecture Prompt** (simplified):
```
You are a solutions architect. Create an architecture overview 
for a hands-on lab.

Context:
- Topic: ${topic}
- Audience Level: ${audience}
- Duration: ${duration} minutes
- Previous objectives: ${context}

Requirements:
- Describe main system components
- Explain how components interact
- Include resource requirements
- Format with clear sections

Provide a technical but accessible architecture overview.
```

## API Error Handling

```typescript
import Anthropic from '@anthropic-ai/sdk';

try {
  const message = await client.messages.create({...});
} catch (error) {
  if (error instanceof Anthropic.APIError) {
    if (error.status === 401) {
      // Invalid API key
      console.error('Invalid API key');
    } else if (error.status === 429) {
      // Rate limited
      console.error('Rate limited, try again later');
    } else if (error.status === 500) {
      // Server error
      console.error('Server error, try again');
    }
  }
}
```

## Token Counting & Optimization

### Current Usage
```
Per Lab Generation:
- Average input tokens: ~150,000
- Average output tokens: ~120,000
- Total: ~270,000 tokens
- Cost: ~$0.70-$1.00 per lab
```

### Optimization Strategies

**If tokens are too high:**
```typescript
// Reduce MAX_TOKENS in .env.local
MAX_TOKENS=2048  // Instead of 4096

// Or use a faster model
LAB_GENERATION_MODEL=claude-opus-4-7
```

**If quality is too low:**
```typescript
// Increase context in prompts
// Refine prompt instructions
// Use longer max_tokens (up to 4096)
```

## Testing Claude Integration

### Manual Testing
```bash
# 1. npm run dev
# 2. Open http://localhost:3000
# 3. Fill form and generate
# 4. Check browser console for logs
# 5. Verify API response in Network tab
```

### Debug Logging
```typescript
// Add to any agent:
console.log('[Agent Name]', 'Input:', input);
console.log('[Agent Name]', 'Prompt:', prompt);
console.log('[Agent Name]', 'Response:', content.text.substring(0, 200));
```

### Testing Specific Agents
```typescript
// In browser console or test file:
import { generateObjectivesAgent } from '@/agents/objectives';

const result = await generateObjectivesAgent(
  { topic: 'Test', audience: 'Beginner', duration: 60 },
  ''
);
console.log(result);
```

## Advanced Customization

### Custom Orchestration
```typescript
// Create src/agents/custom-orchestrator.ts
export const customOrchestration = async (input) => {
  // Custom sequencing or parallel execution
  // Different subagent combinations
  // Custom context passing logic
};
```

### Custom Skill
```typescript
// Create src/skills/custom-skill.ts
export const mySkill = (lab: GeneratedLab) => {
  // Custom processing logic
  // Return modified lab or metadata
};
```

### Model Switching
```typescript
// In .env.local
LAB_GENERATION_MODEL=claude-opus-4-8  # Default (best)
LAB_GENERATION_MODEL=claude-opus-4-7  # Faster, still good
LAB_GENERATION_MODEL=claude-sonnet-5  # Budget option
```

## Production Recommendations

### For Scalability
1. **API Key Management**: Use environment variables
2. **Rate Limiting**: Implement request throttling
3. **Caching**: Cache frequently generated topics
4. **Monitoring**: Track API usage and errors
5. **Cost Tracking**: Monitor token consumption

### For Reliability
1. **Retry Logic**: Implement exponential backoff
2. **Fallbacks**: Have default labs if generation fails
3. **Validation**: Always validate generated content
4. **Logging**: Comprehensive error logging
5. **Status Monitoring**: Track API health

### For Security
1. **API Key Rotation**: Regularly rotate keys
2. **Input Validation**: Sanitize all user inputs
3. **Output Filtering**: Filter generated content
4. **Rate Limiting**: Prevent abuse
5. **Audit Logging**: Log all generation requests

## Resources

### Official Documentation
- [Claude API Docs](https://docs.anthropic.com/)
- [Claude Models](https://docs.anthropic.com/en/docs/about-claude/models/overview)
- [API Reference](https://docs.anthropic.com/en/api/messages)

### Console & Monitoring
- [Anthropic Console](https://console.anthropic.com/)
- [API Key Management](https://console.anthropic.com/account/keys)
- [Usage Dashboard](https://console.anthropic.com/account/usage)

### Example Projects
- Check the `/src` directory structure
- Review prompt patterns in agent files
- See error handling in API routes

## Troubleshooting Claude Issues

### "ANTHROPIC_API_KEY not set"
```bash
# Check .env.local exists
ls -la .env.local

# Verify API key format
# Should start with: sk-ant-...

# Restart dev server
npm run dev
```

### "401 Unauthorized"
```bash
# Get new key from console
# https://console.anthropic.com/account/keys

# Update .env.local
# Restart npm dev
```

### "Rate limit exceeded (429)"
```bash
# Wait a few minutes
# Check usage at console
# Consider upgrading plan
```

### "Lab generation is slow"
```bash
# This is normal (30-60 seconds expected)
# Multiple subagents running sequentially
# Claude processing time ~5-8 seconds per agent
```

### "Low quality output"
```bash
# Check validation score in response
# Regenerate (quality varies by topic)
# Try adjusting audience level
# Review prompts in agent files
```

## Feedback & Improvements

### Suggest Improvements
1. Regenerate with different audience level
2. Adjust topic specificity
3. Increase/decrease duration
4. Check validation warnings
5. Export and manually refine

### Report Issues
1. Note exact error message
2. Check .env.local configuration
3. Verify API key is valid
4. Check console logs
5. Try with simpler topic

---

**Need help?** See [README.md](./README.md) for quick start or [ARCHITECTURE.md](./ARCHITECTURE.md) for deep dive.
