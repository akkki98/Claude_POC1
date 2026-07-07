/**
 * Lab Display Component
 * Displays generated lab content with tabs and export options
 */

import React, { useState } from 'react';
import { GeneratedLab } from '@/lib/anthropic';

interface LabDisplayProps {
  lab: GeneratedLab;
  timing?: {
    setup: number;
    objectives: number;
    architecture: number;
    instructions: number;
    validation: number;
    troubleshooting: number;
    cleanup: number;
    total: number;
  };
  validation?: {
    isValid: boolean;
    score: number;
    errors: string[];
    warnings: string[];
  };
}

export const LabDisplay: React.FC<LabDisplayProps> = ({
  lab,
  timing,
  validation,
}) => {
  const [activeSection, setActiveSection] = useState<keyof typeof lab.sections>(
    'objectives'
  );
  const [exportFormat, setExportFormat] = useState<
    'markdown' | 'html' | 'json'
  >('markdown');
  const [isExporting, setIsExporting] = useState(false);

  const sections = [
    { key: 'objectives', label: 'Objectives' },
    { key: 'architecture', label: 'Architecture' },
    { key: 'setup', label: 'Setup' },
    { key: 'instructions', label: 'Instructions' },
    { key: 'validation', label: 'Validation' },
    { key: 'troubleshooting', label: 'Troubleshooting' },
    { key: 'cleanup', label: 'Cleanup' },
    { key: 'quiz', label: 'Quiz' },
  ] as const;

  const currentSection =
    lab.sections[activeSection as keyof typeof lab.sections];

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await fetch('/api/export-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lab, format: exportFormat }),
      });

      const data = await response.json();
      if (data.success) {
        const blob = new Blob([data.content], { type: data.mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = data.filename;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export lab');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="lab-display">
      <div className="lab-header">
        <div>
          <h1>{lab.topic}</h1>
          <p className="lab-meta">
            <span>{lab.audience}</span> • <span>{lab.duration} minutes</span>
          </p>
        </div>
        <div className="export-controls">
          <select
            value={exportFormat}
            onChange={(e) =>
              setExportFormat(e.target.value as 'markdown' | 'html' | 'json')
            }
            disabled={isExporting}
          >
            <option value="markdown">Markdown</option>
            <option value="html">HTML</option>
            <option value="json">JSON</option>
          </select>
          <button onClick={handleExport} disabled={isExporting}>
            {isExporting ? 'Exporting...' : 'Export'}
          </button>
        </div>
      </div>

      {validation && (
        <div
          className={`validation-banner ${validation.isValid ? 'valid' : 'invalid'}`}
        >
          <p>
            <strong>Quality Score: {validation.score}/100</strong>
          </p>
          {validation.errors.length > 0 && (
            <ul>
              {validation.errors.map((err, i) => (
                <li key={i}>❌ {err}</li>
              ))}
            </ul>
          )}
          {validation.warnings.length > 0 && (
            <ul>
              {validation.warnings.map((warn, i) => (
                <li key={i}>⚠️ {warn}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {timing && (
        <div className="timing-info">
          <h3>Recommended Time Allocation</h3>
          <div className="timing-grid">
            {Object.entries(timing)
              .filter(([key]) => key !== 'total')
              .map(([key, minutes]) => (
                <div key={key} className="timing-item">
                  <span className="timing-label">
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </span>
                  <span className="timing-value">{minutes} min</span>
                </div>
              ))}
          </div>
        </div>
      )}

      <div className="tabs">
        {sections.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveSection(key)}
            className={`tab ${activeSection === key ? 'active' : ''}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="content">
        <h2>{currentSection.title}</h2>
        <div className="section-content">
          {currentSection.content.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </div>

      <style jsx>{`
        .lab-display {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .lab-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 24px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 8px;
        }

        h1 {
          margin: 0;
          font-size: 28px;
        }

        .lab-meta {
          margin: 8px 0 0 0;
          opacity: 0.9;
          display: flex;
          gap: 12px;
          font-size: 14px;
        }

        .export-controls {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .export-controls select,
        .export-controls button {
          padding: 8px 16px;
          border: none;
          border-radius: 4px;
          font-size: 14px;
          cursor: pointer;
          background: white;
          color: #333;
          font-weight: 600;
        }

        .export-controls button:hover:not(:disabled) {
          background: #f0f0f0;
        }

        .export-controls button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .validation-banner {
          padding: 16px;
          border-radius: 4px;
          border-left: 4px solid;
        }

        .validation-banner.valid {
          background: #dcfce7;
          border-left-color: #22c55e;
          color: #166534;
        }

        .validation-banner.invalid {
          background: #fee2e2;
          border-left-color: #ef4444;
          color: #991b1b;
        }

        .validation-banner ul {
          margin: 8px 0 0 0;
          padding-left: 20px;
        }

        .validation-banner li {
          margin: 4px 0;
        }

        .timing-info {
          padding: 16px;
          background: #f9fafb;
          border-radius: 4px;
          border: 1px solid #e5e7eb;
        }

        .timing-info h3 {
          margin: 0 0 12px 0;
          font-size: 14px;
        }

        .timing-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 12px;
        }

        .timing-item {
          display: flex;
          justify-content: space-between;
          padding: 8px;
          background: white;
          border-radius: 4px;
          font-size: 13px;
        }

        .timing-label {
          font-weight: 600;
        }

        .timing-value {
          color: #667eea;
          font-weight: 700;
        }

        .tabs {
          display: flex;
          gap: 8px;
          border-bottom: 2px solid #e5e7eb;
          overflow-x: auto;
          padding-bottom: 12px;
        }

        .tab {
          padding: 8px 16px;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          color: #6b7280;
          border-bottom: 2px solid transparent;
          margin-bottom: -14px;
          transition: all 0.2s;
        }

        .tab:hover {
          color: #1f2937;
        }

        .tab.active {
          color: #667eea;
          border-bottom-color: #667eea;
        }

        .content {
          padding: 24px;
          background: white;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }

        .content h2 {
          margin-top: 0;
          margin-bottom: 16px;
          color: #1f2937;
        }

        .section-content {
          line-height: 1.6;
          color: #374151;
        }

        .section-content p {
          margin: 0 0 12px 0;
        }

        .section-content p:last-child {
          margin-bottom: 0;
        }
      `}</style>
    </div>
  );
};
