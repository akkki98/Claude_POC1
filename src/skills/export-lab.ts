/**
 * Export Lab Skill
 * Handles exporting lab content to various formats (Markdown, PDF, HTML)
 */

import { GeneratedLab } from '@/lib/anthropic';

export interface ExportOptions {
  format: 'markdown' | 'html' | 'json';
  includeMetadata?: boolean;
  includeQuiz?: boolean;
}

export const exportLabAsMarkdown = (lab: GeneratedLab): string => {
  const sections = [
    `# ${lab.topic} Lab`,
    `**Audience:** ${lab.audience}`,
    `**Duration:** ${lab.duration} minutes`,
    `**Generated:** ${new Date(lab.generatedAt).toLocaleDateString()}`,
    '',
  ];

  Object.entries(lab.sections).forEach(([key, section]) => {
    sections.push(`## ${section.title}`);
    sections.push('');
    sections.push(section.content);
    sections.push('');
  });

  return sections.join('\n');
};

export const exportLabAsHtml = (lab: GeneratedLab): string => {
  const markdown = exportLabAsMarkdown(lab);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${lab.topic} Lab</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; max-width: 900px; margin: 0 auto; padding: 20px; }
    h1 { color: #1a73e8; border-bottom: 3px solid #1a73e8; padding-bottom: 10px; }
    h2 { color: #1f2937; margin-top: 30px; }
    code { background: #f5f5f5; padding: 2px 6px; border-radius: 3px; font-family: 'Monaco', monospace; }
    pre { background: #f5f5f5; padding: 15px; border-radius: 5px; overflow-x: auto; }
    .metadata { background: #f0f4ff; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
  </style>
</head>
<body>
  <div class="metadata">
    <p><strong>Topic:</strong> ${lab.topic}</p>
    <p><strong>Audience:</strong> ${lab.audience}</p>
    <p><strong>Duration:</strong> ${lab.duration} minutes</p>
  </div>
  <div>${formatMarkdownToHtml(markdown)}</div>
</body>
</html>`;
};

export const exportLabAsJson = (lab: GeneratedLab): string => {
  return JSON.stringify(lab, null, 2);
};

export const exportLab = (
  lab: GeneratedLab,
  options: ExportOptions
): string => {
  switch (options.format) {
    case 'markdown':
      return exportLabAsMarkdown(lab);
    case 'html':
      return exportLabAsHtml(lab);
    case 'json':
      return exportLabAsJson(lab);
    default:
      return exportLabAsMarkdown(lab);
  }
};

// Simple markdown to HTML converter (basic support)
const formatMarkdownToHtml = (markdown: string): string => {
  let html = markdown
    .replace(/^### (.*?)$/gm, '<h3>$1</h3>')
    .replace(/^## (.*?)$/gm, '<h2>$1</h2>')
    .replace(/^# (.*?)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^/gm, '<p>');

  return html;
};
