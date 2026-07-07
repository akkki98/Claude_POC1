# Lab Generator - Setup & Usage Guide

AI-powered hands-on lab generator using Claude API, subagents, and skills.

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Claude API key from [Anthropic](https://console.anthropic.com/)

## Quick Start

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. Configure API Key

Create `.env.local` in the project root:

```bash
# Copy example configuration
cp .env.example .env.local
```

Then edit `.env.local` and add your Claude API key:

```
ANTHROPIC_API_KEY=sk-ant-your-actual-api-key-here
NEXT_PUBLIC_API_URL=http://localhost:3000
LAB_GENERATION_MODEL=claude-opus-4-8
```

**Getting Your API Key:**
1. Go to [Anthropic Console](https://console.anthropic.com/dashboard)
2. Navigate to "API Keys"
3. Click "Create Key"
4. Copy the key and paste it into `.env.local`

### 3. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### 4. Build for Production

```bash
npm run build
npm start
```

## Architecture Overview

### Directory Structure

```
src/
├── agents/              # Claude Subagents for each lab section
│   ├── orchestrator.ts # Main coordinator agent
│   ├── objectives.ts   # Learning objectives generation
│   ├── architecture.ts # System architecture design
│   ├── setup.ts        # Lab setup instructions
│   ├── instructions.ts # Hands-on step-by-step guide
│   ├── validation.ts   # Success criteria & validation
│   ├── troubleshooting.ts # Common issues & solutions
│   ├── cleanup.ts      # Teardown procedures
│   └── quiz.ts         # Assessment questions
├── skills/             # Reusable capabilities
│   ├── export-lab.ts   # Export to Markdown/HTML/JSON
│   ├── validate-lab.ts # Quality validation
│   └── timing-allocator.ts # Time allocation guidance
├── components/         # React UI components
│   ├── LabForm.tsx     # Input form
│   └── LabDisplay.tsx  # Results display
├── pages/
│   ├── index.tsx       # Main page
│   └── api/
│       ├── generate-lab.ts  # Lab generation API
│       └── export-lab.ts    # Export API
└── lib/
    └── anthropic.ts    # Claude API integration
```

## How It Works

### 1. Lab Generation Flow

```
User Input
    ↓
  Form Submission
    ↓
  API: /api/generate-lab
    ↓
  Orchestrator Agent (coordinator)
    ↓
  [Parallel Subagent Execution]
    ├→ Objectives Agent
    ├→ Architecture Agent
    ├→ Setup Agent
    ├→ Instructions Agent
    ├→ Validation Agent
    ├→ Troubleshooting Agent
    ├→ Cleanup Agent
    └→ Quiz Agent
    ↓
  Skills Application
    ├→ Content Validation
    └→ Time Allocation
    ↓
  Display Results
```

### 2. Claude Subagents

Each subagent specializes in a specific lab section:

- **Orchestrator**: Coordinates all subagents, manages context passing
- **Objectives Agent**: Creates 4-6 SMART learning objectives
- **Architecture Agent**: Designs system components and topology
- **Setup Agent**: Provides prerequisites and installation steps
- **Instructions Agent**: Creates 8-15 hands-on steps
- **Validation Agent**: Defines success criteria and checkpoints
- **Troubleshooting Agent**: Documents common issues and solutions
- **Cleanup Agent**: Provides safe teardown procedures
- **Quiz Agent**: Generates 10 assessment questions with answers

### 3. Claude Skills

Reusable capabilities applied to generated content:

- **Export Skill**: Convert labs to Markdown, HTML, or JSON
- **Validation Skill**: Check content quality and completeness
- **Timing Allocator**: Distribute duration across sections based on audience

## API Endpoints

### POST /api/generate-lab

Generates a complete lab.

**Request:**
```json
{
  "topic": "Azure Functions",
  "audience": "Intermediate",
  "duration": 90
}
```

**Response:**
```json
{
  "success": true,
  "lab": { /* Generated lab content */ },
  "timing": { /* Time allocation */ },
  "validation": { /* Quality metrics */ }
}
```

### POST /api/export-lab

Exports lab to specified format.

**Request:**
```json
{
  "lab": { /* Lab object */ },
  "format": "markdown"
}
```

**Response:**
```json
{
  "success": true,
  "content": "# Lab Content...",
  "filename": "lab-azure-functions.md",
  "mimeType": "text/markdown"
}
```

## Configuration Options

Edit `.env.local` to customize:

```env
# API Configuration
ANTHROPIC_API_KEY=sk-ant-...              # Required: Your Claude API key
NEXT_PUBLIC_API_URL=http://localhost:3000 # Web app URL
NODE_ENV=development                      # development or production

# Lab Generation
LAB_GENERATION_MODEL=claude-opus-4-8      # Model to use
ENABLE_STREAMING=true                     # Stream responses
MAX_TOKENS=4096                          # Max tokens per request
```

## Supported Technologies

The lab generator works with any technology, including:

- **Cloud Platforms**: Azure, AWS, GCP
- **Container Tech**: Kubernetes, Docker, Podman
- **Infrastructure**: Terraform, CloudFormation, ARM Templates
- **AI/ML**: GitHub Copilot, LangChain, LLMs
- **DevOps**: CI/CD, GitHub Actions, Jenkins
- **Programming**: Python, Node.js, Go, Java, etc.
- **Databases**: SQL Server, PostgreSQL, MongoDB
- **And more...**

## Best Practices

### For Optimal Lab Generation

1. **Be Specific**: Use clear topic names (e.g., "Azure Functions with Python" instead of just "Azure")
2. **Choose Right Audience**: Select level matching your participants
3. **Realistic Duration**: 60-180 minutes works best
4. **Review Results**: Check validation scores and errors
5. **Export Format**: Use Markdown for editing, HTML for sharing

### For Your Organization

1. **Brand Labs**: Export as HTML and customize CSS
2. **Version Control**: Save generated labs in git
3. **Iterate**: Regenerate with different parameters to find best version
4. **Share**: Export as Markdown for easy collaboration
5. **Archive**: Keep successful labs for future reference

## Troubleshooting

### "ANTHROPIC_API_KEY environment variable is not set"

**Solution:** 
- Ensure `.env.local` exists in project root
- API key is correctly set without quotes
- Restart dev server after changing env file

### Lab generation takes too long

**Solution:**
- This is normal for first request (subagent orchestration)
- Subsequent requests should be faster
- Check API usage limits at [Anthropic Console](https://console.anthropic.com/)

### API key is invalid

**Solution:**
- Visit [Anthropic Console](https://console.anthropic.com/dashboard)
- Generate a new API key
- Update `.env.local`

### Export button not working

**Solution:**
- Ensure lab generation completed successfully
- Check browser console for errors
- Verify API response contains valid lab object

## Development

### Type Checking

```bash
npm run type-check
```

### Code Structure

- **Pages**: Next.js pages in `src/pages/`
- **Components**: React components in `src/components/`
- **Agents**: Claude subagents in `src/agents/`
- **Skills**: Reusable capabilities in `src/skills/`
- **APIs**: Backend routes in `src/pages/api/`

### Adding a New Subagent

1. Create `src/agents/my-agent.ts`
2. Export a function following the pattern of existing agents
3. Add to orchestrator imports and execution
4. Test via UI

### Adding a New Skill

1. Create `src/skills/my-skill.ts`
2. Export utility functions
3. Use in API routes or components
4. Test functionality

## Performance Notes

- **First Generation**: ~30-60 seconds (model processing)
- **Subsequent Requests**: ~20-40 seconds (subject to Claude API latency)
- **Export**: Instant (client-side processing)

## Costs

Using Claude API with this application:

- Typical lab generation: ~150k-200k input tokens
- Estimate: ~$0.50-$1.00 per lab
- Monitor usage at [Anthropic Console](https://console.anthropic.com/)

## Support

For issues, questions, or suggestions:

1. Check this documentation
2. Review generated lab content quality
3. Check error messages in browser console
4. Verify API key and configuration
5. Check [Anthropic Docs](https://docs.anthropic.com/)

## License

This project is provided as-is for demonstration purposes.

## Next Steps

1. ✅ Install and configure API key
2. ✅ Run development server
3. ✅ Generate your first lab
4. ✅ Export and review content
5. ✅ Customize styling and branding
6. ✅ Share labs with your team
