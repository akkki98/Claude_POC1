# Lab Generator - Architecture & Claude Integration

Comprehensive technical documentation of the Lab Generator application.

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    User Interface (Next.js)                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Form Input: Topic, Audience, Duration              │   │
│  └──────────────────┬───────────────────────────────────┘   │
└─────────────────────┼───────────────────────────────────────┘
                      │ HTTP POST /api/generate-lab
┌─────────────────────▼───────────────────────────────────────┐
│              API Layer (Next.js Backend)                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  generate-lab.ts - Request validation & routing      │   │
│  └──────────────────┬───────────────────────────────────┘   │
└─────────────────────┼───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│           Orchestration Layer (Subagents)                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  orchestrator.ts - Coordinates subagent execution    │   │
│  └────────────────────────────────────────────────────┬─┘   │
│         ┌────────────────────────────────────────────┘      │
│         │                                                     │
│  ┌──────▼──────────────────────────────────────────────┐    │
│  │          Specialized Subagents (Sequential)          │    │
│  │  • objectives.ts  → Learning goals                  │    │
│  │  • architecture.ts → System design                  │    │
│  │  • setup.ts → Prerequisites & installation          │    │
│  │  • instructions.ts → Step-by-step tasks             │    │
│  │  • validation.ts → Success criteria                 │    │
│  │  • troubleshooting.ts → Problem solutions           │    │
│  │  • cleanup.ts → Teardown procedures                 │    │
│  │  • quiz.ts → Assessment questions                   │    │
│  └──────┬───────────────────────────────────────────────┘   │
└─────────┼───────────────────────────────────────────────────┘
          │
┌─────────▼───────────────────────────────────────────────────┐
│            Skills Layer (Reusable Capabilities)             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  export-lab.ts → Markdown, HTML, JSON export        │   │
│  │  validate-lab.ts → Content quality checks           │   │
│  │  timing-allocator.ts → Duration distribution        │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
          │
┌─────────▼───────────────────────────────────────────────────┐
│              Claude API Integration Layer                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  anthropic.ts - API client & prompting              │   │
│  │  • Model: claude-opus-4-8                           │   │
│  │  • Max tokens: 4096 per request                     │   │
│  │  • Context handling & format management             │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
          │
┌─────────▼───────────────────────────────────────────────────┐
│              Anthropic Claude API (Remote)                   │
│  • Model: claude-opus-4-8 (latest, most capable)            │
│  • Region: Anthropic's secure infrastructure                │
│  • Batching & streaming support                             │
└─────────────────────────────────────────────────────────────┘
```

## Claude Subagents - Detailed Breakdown

### 1. Orchestrator Agent (`src/agents/orchestrator.ts`)

**Role**: Master coordinator that orchestrates all subagent execution

**Responsibilities**:
- Validate input parameters
- Sequence subagent execution
- Manage context passing between agents
- Aggregate results into final lab structure
- Error handling and retry logic

**Execution Flow**:
```typescript
orchestrateLabGeneration(input)
  ├─ generateObjectivesAgent() → content for architecture
  ├─ generateArchitectureAgent(previous) → content for setup
  ├─ generateSetupAgent(previous) → content for instructions
  ├─ generateInstructionsAgent(previous) → content for validation
  ├─ generateValidationAgent(previous) → content for troubleshooting
  ├─ generateTroubleshootingAgent(previous) → content for cleanup
  ├─ generateCleanupAgent(previous) → content for quiz
  ├─ generateQuizAgent(previous) → final content
  └─ Aggregate into GeneratedLab object
```

### 2. Objectives Agent (`src/agents/objectives.ts`)

**Role**: Creates clear, measurable learning outcomes

**Input Context**:
- Topic, Audience level, Duration

**Output**:
- 4-6 numbered learning objectives
- Uses action verbs (create, deploy, configure)
- SMART criteria: Specific, Measurable, Achievable, Relevant, Time-bound

**Prompt Strategy**:
- Instructs Claude to be an instructional designer
- Specifies format (numbered list)
- Emphasizes measurability and achievability

**Token Usage**: ~1000 max tokens

### 3. Architecture Agent (`src/agents/architecture.ts`)

**Role**: Designs system architecture and components

**Input Context**:
- Topic, Audience, Duration
- Previous: Objectives content

**Output**:
- Component descriptions
- System topology/interactions
- Resource requirements
- External dependencies

**Prompt Strategy**:
- Positions Claude as solutions architect
- Requests technical but accessible content
- Includes previous objectives for consistency
- Requires structured sections

**Token Usage**: ~2000 max tokens

### 4. Setup Agent (`src/agents/setup.ts`)

**Role**: Creates detailed setup and prerequisites

**Input Context**:
- Topic, Audience, Duration
- Previous: Architecture content

**Output**:
- Prerequisites list (tools, accounts, versions)
- Step-by-step setup instructions
- Time estimates per step
- Verification steps
- System requirements

**Prompt Strategy**:
- Emphasizes clarity for ${audience} level
- Includes time estimates
- Requires verification steps
- Links to documentation

**Token Usage**: ~2500 max tokens

### 5. Instructions Agent (`src/agents/instructions.ts`)

**Role**: Creates hands-on step-by-step lab exercises

**Input Context**:
- Topic, Audience, Duration
- Previous: Setup content for context

**Output**:
- 8-15 clear numbered steps
- For each step:
  - Action description
  - Expected output/result
  - Time estimate
  - Code/command snippets (in code blocks)
- Checkpoint validations
- Progressive complexity

**Prompt Strategy**:
- Emphasizes actionable steps
- Requests code snippets
- Includes expected outputs
- Gradual complexity increase

**Token Usage**: ~3500 max tokens

### 6. Validation Agent (`src/agents/validation.ts`)

**Role**: Defines success criteria and verification

**Input Context**:
- Topic, Audience, Duration
- Previous: Instructions for context

**Output**:
- 5-8 validation checks
- Measurable success criteria
- Exact commands/methods to verify
- Pass/fail indicators
- Organized by checkpoint

**Prompt Strategy**:
- Focuses on observability
- Requests exact commands
- Defines clear pass/fail
- Organized as checklist

**Token Usage**: ~2000 max tokens

### 7. Troubleshooting Agent (`src/agents/troubleshooting.ts`)

**Role**: Documents common issues and solutions

**Input Context**:
- Topic, Audience, Duration
- Previous: Content for context

**Output**:
- 8-12 common problems
- For each: description, symptoms, causes, solutions
- Organized by severity
- Diagnostic commands
- Escalation paths

**Prompt Strategy**:
- Positions Claude as support expert
- Requests FAQ format
- Includes diagnostic steps
- Prevention tips

**Token Usage**: ~3000 max tokens

### 8. Cleanup Agent (`src/agents/cleanup.ts`)

**Role**: Provides safe resource cleanup/teardown

**Input Context**:
- Topic, Audience, Duration
- Previous: All prior content

**Output**:
- 6-10 ordered cleanup steps
- Resource-type organization
- Exact deletion commands
- Verification steps
- Cost optimization notes
- Warnings for destructive ops

**Prompt Strategy**:
- Emphasizes safety
- Requires ordered steps
- Includes verification
- Provides full + partial options

**Token Usage**: ~2500 max tokens

### 9. Quiz Agent (`src/agents/quiz.ts`)

**Role**: Generates assessment questions

**Input Context**:
- Topic, Audience, Duration
- Previous: All content for coverage

**Output**:
- 10 multiple-choice questions
- 4 options each (A-D)
- Answer key with explanations
- Difficulty levels
- Coverage of learning objectives

**Prompt Strategy**:
- Positions as assessment expert
- Specifies exact format
- Requests difficulty levels
- Emphasizes application over recall

**Token Usage**: ~3000 max tokens

## Claude Skills - Reusable Capabilities

### 1. Export Skill (`src/skills/export-lab.ts`)

**Purpose**: Convert lab to multiple formats

**Capabilities**:
- **exportLabAsMarkdown()**: UTF-8 markdown with frontmatter
- **exportLabAsHtml()**: Self-contained HTML with embedded CSS
- **exportLabAsJson()**: Pretty-printed JSON representation

**Use Cases**:
- Download as Markdown for editing
- Generate HTML for web publishing
- Export JSON for API integration
- Version control in git

**Output Files**:
- `lab-{topic}.md` - Markdown format
- `lab-{topic}.html` - Standalone HTML
- `lab-{topic}.json` - JSON representation

### 2. Validation Skill (`src/skills/validate-lab.ts`)

**Purpose**: Quality assurance and content validation

**Checks Performed**:
- Structure validation (all sections present)
- Content completeness (minimum word counts)
- Metadata validation (timestamps, fields)
- Quality scoring (0-100)

**Validation Levels**:
- **Errors** (critical, score -10 to -20 each)
- **Warnings** (suggestions, score -5 each)

**Scoring Rubric**:
```
Base Score: 100
- Missing topic: -20
- Missing audience: -15
- Invalid duration: -15
- Each missing section: -10
- Brief section (<min words): -5
- Invalid timestamp: -10
Total: 0-100
```

**Output**:
- isValid: boolean
- score: 0-100
- errors: string[]
- warnings: string[]

### 3. Timing Allocator Skill (`src/skills/timing-allocator.ts`)

**Purpose**: Distribute lab duration across sections

**Allocation Strategy**:
- Default (Intermediate):
  - Setup: 15%
  - Objectives: 5%
  - Architecture: 10%
  - Instructions: 45% (largest section)
  - Validation: 10%
  - Troubleshooting: 10%
  - Cleanup: 5%

- Beginner Adjustments:
  - More setup time (20% → more hand-holding)
  - Less architecture (5% → simplified)
  - Slightly less instructions (40%)

- Advanced Adjustments:
  - Less setup (10% → assumes experience)
  - More architecture (15% → deeper design)
  - More instructions (55% → complex tasks)

**Output**:
```typescript
{
  setup: number;
  objectives: number;
  architecture: number;
  instructions: number;
  validation: number;
  troubleshooting: number;
  cleanup: number;
  total: number;
}
```

## Context Passing Architecture

The system uses **sequential context passing** to ensure consistency:

```typescript
// Flow 1: Objectives generated
objectives = generateObjectivesAgent(input, "")
previousContent = objectives.content

// Flow 2: Architecture uses objectives context
architecture = generateArchitectureAgent(input, previousContent)
previousContent += architecture.content

// Flow 3: Setup uses objectives + architecture
setup = generateSetupAgent(input, previousContent)
// ... and so on

// Result: Each section is aware of prior sections
```

**Benefits**:
- Ensures consistency across sections
- Later sections can reference earlier ones
- Builds progressively on context
- Improves coherence of final lab

## Claude API Integration (`src/lib/anthropic.ts`)

### Client Initialization

```typescript
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});
```

### Message Creation

```typescript
const message = await client.messages.create({
  model: "claude-opus-4-8",           // Latest, most capable
  max_tokens: 4096,                   // Per request limit
  messages: [
    {
      role: "user",
      content: prompt,                // Carefully crafted prompt
    },
  ],
});
```

### Token Management

- **Input Tokens**: ~150k-200k per lab generation
- **Output Tokens**: ~120k-150k
- **Total**: ~270k-350k per lab
- **Cost**: ~$0.50-$1.00 per lab (with Claude Opus pricing)

### Error Handling

```typescript
try {
  const message = await client.messages.create(...);
  // Process response
} catch (error) {
  if (error instanceof Anthropic.APIError) {
    // Handle API errors
    console.error('API Error:', error.status, error.message);
  }
}
```

## Data Flow Diagram

```
┌─────────────────────────────────────────┐
│   User submits form                     │
│   Topic: "Azure Functions"              │
│   Audience: "Intermediate"              │
│   Duration: 90 minutes                  │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│   API Validation                        │
│   • Check field presence                │
│   • Validate duration range (30-480)    │
│   • Prepare input object                │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│   Call orchestrateLabGeneration()       │
└────────────┬────────────────────────────┘
             │
             ├─────────────────────────────────────┐
             │                                     │
             ▼                                     ▼
    ┌──────────────────┐            ┌──────────────────┐
    │  Objectives      │            │  Architecture    │
    │  Agent           │            │  Agent           │
    │                  │            │                  │
    │ Input: topic,    │            │ Input: previous  │
    │ audience,        │            │ objectives       │
    │ duration         │            │                  │
    │                  │            │ Claude API call  │
    │ Claude API call  │            │ +2000 tokens     │
    │ +1000 tokens     │            │                  │
    │                  │            │ Output:          │
    │ Output: goals    │            │ architecture     │
    └────────┬─────────┘            │ description      │
             │                      └─────────┬────────┘
             └──────────────────────────────┬──────────────────┐
                                            │                  │
                              ┌─────────────▼──────────────┐   │
                              │  Setup Agent               │   │
                              │  Architecture Agency       │   │
                              │  Instructions Agent        │   │
                              │  Validation Agent          │   │
                              │  Troubleshooting Agent     │   │
                              │  Cleanup Agent             │   │
                              │  Quiz Agent                │   │
                              │ (Sequential execution)     │   │
                              └─────────────┬──────────────┘   │
                                            │                  │
                                            ▼                  ▼
                              ┌────────────────────────────────┐
                              │   Apply Skills                 │
                              │   • Validate lab content       │
                              │   • Allocate timing            │
                              │   • Prepare export options     │
                              └────────────┬───────────────────┘
                                           │
                                           ▼
                              ┌────────────────────────────────┐
                              │   Return GeneratedLab object   │
                              │   • All sections               │
                              │   • Timing allocation          │
                              │   • Validation scores          │
                              │   • Metadata                   │
                              └────────────┬───────────────────┘
                                           │
                                           ▼
                              ┌────────────────────────────────┐
                              │   Display in UI                │
                              │   • Tabbed interface           │
                              │   • Export options             │
                              │   • Quality metrics            │
                              └────────────────────────────────┘
```

## Performance Considerations

### Latency Profile

| Operation | Duration | Notes |
|-----------|----------|-------|
| Objectives | 5-8s | Quick generation |
| Architecture | 8-12s | Moderate complexity |
| Setup | 10-15s | Detailed steps |
| Instructions | 15-20s | Largest section |
| Validation | 8-12s | Moderate |
| Troubleshooting | 12-18s | Many issues |
| Cleanup | 8-12s | Ordered steps |
| Quiz | 10-15s | Format-heavy |
| **Total** | **30-60s** | First request |

### Token Distribution

| Agent | Input Tokens | Output Tokens | Total |
|-------|-------------|--------------|-------|
| Objectives | 500 | 800 | 1,300 |
| Architecture | 1,200 | 1,200 | 2,400 |
| Setup | 1,500 | 1,500 | 3,000 |
| Instructions | 2,000 | 2,500 | 4,500 |
| Validation | 1,500 | 1,200 | 2,700 |
| Troubleshooting | 1,800 | 2,000 | 3,800 |
| Cleanup | 1,500 | 1,300 | 2,800 |
| Quiz | 1,500 | 1,800 | 3,300 |
| **Total** | ~150k | ~120k | ~270k |

### Cost Analysis

- Claude Opus 4.8 pricing (January 2025):
  - Input: $3 per million tokens
  - Output: $15 per million tokens
- Per lab cost: ~$0.70-$1.00
- Break-even: High-value for organizational labs

## Scalability & Extensibility

### Adding New Lab Sections

1. Create new agent file: `src/agents/newsection.ts`
2. Follow existing agent pattern
3. Add to orchestrator execution
4. Update UI tabs if needed

### Custom Export Formats

Extend `src/skills/export-lab.ts`:

```typescript
export const exportLabAsCustomFormat = (lab: GeneratedLab): string => {
  // Custom implementation
};
```

### Custom Validation Rules

Extend `src/skills/validate-lab.ts`:

```typescript
const customValidation = (lab: GeneratedLab) => {
  // Additional validation logic
};
```

## Security Considerations

### API Key Protection

- Stored in `.env.local` (never committed)
- Loaded only server-side
- Never exposed to client
- Consider using environment variables in production

### Input Validation

- All user inputs validated on API layer
- Topic/audience cleaned before prompting
- Duration range enforced (30-480 min)

### Content Safety

- Claude's built-in safety features active
- No sensitive data in prompts
- Labs generated for educational context

## Monitoring & Debugging

### Logging Strategy

```typescript
console.log(`[Agent] Starting generation...`);
console.log(`[API] Request received...`);
console.log(`[Skill] Validation completed...`);
```

### Error Handling

- Try-catch blocks in all agents
- Detailed error messages
- Graceful degradation
- User-friendly error responses

## Future Enhancements

### Potential Features

1. **Multi-language Support**: Generate labs in different languages
2. **Custom Branding**: Inject organization logos/colors
3. **Interactive Simulations**: Embed executable code
4. **Video Integration**: Link to tutorial videos
5. **Progress Tracking**: Track participant completion
6. **Feedback Loop**: Improve based on usage
7. **Template Reuse**: Save and reuse successful labs
8. **Version History**: Track lab iterations

### Integration Opportunities

1. **LMS Integration**: Sync with Canvas, Blackboard, Moodle
2. **Git Integration**: Auto-commit labs to repositories
3. **Analytics**: Track lab generation and usage patterns
4. **Webhooks**: Trigger downstream workflows
5. **Collaborative Editing**: Multi-user lab refinement
