/**
 * API Route: POST /api/export-lab
 * Exports generated lab to various formats
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { exportLab } from '@/skills/export-lab';
import { GeneratedLab } from '@/lib/anthropic';

interface ExportLabRequest {
  lab: GeneratedLab;
  format: 'markdown' | 'html' | 'json';
}

interface ExportLabResponse {
  success: boolean;
  content?: string;
  mimeType?: string;
  filename?: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ExportLabResponse>
) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { lab, format } = req.body as ExportLabRequest;

    if (!lab) {
      return res.status(400).json({
        success: false,
        error: 'Lab content is required',
      });
    }

    if (!['markdown', 'html', 'json'].includes(format)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid format. Must be markdown, html, or json',
      });
    }

    const content = exportLab(lab, { format });

    const mimeTypes = {
      markdown: 'text/markdown',
      html: 'text/html',
      json: 'application/json',
    };

    const extensions = {
      markdown: 'md',
      html: 'html',
      json: 'json',
    };

    const filename = `lab-${lab.topic.toLowerCase().replace(/\s+/g, '-')}.${extensions[format]}`;

    res.status(200).json({
      success: true,
      content,
      mimeType: mimeTypes[format],
      filename,
    });
  } catch (error) {
    console.error('[API] Export error:', error);

    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';

    res.status(500).json({
      success: false,
      error: `Failed to export lab: ${message}`,
    });
  }
}
