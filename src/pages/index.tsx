/**
 * Home Page
 * Main interface for the Lab Generator application
 */

import React, { useState } from 'react';
import Head from 'next/head';
import { LabForm } from '@/components/LabForm';
import { LabDisplay } from '@/components/LabDisplay';
import { LabGenerationInput, GeneratedLab } from '@/lib/anthropic';

interface GenerateLabResponse {
  success: boolean;
  lab?: GeneratedLab;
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
  error?: string;
}

export default function Home() {
  const [generatedLab, setGeneratedLab] = useState<GeneratedLab | null>(null);
  const [timing, setTiming] = useState<GenerateLabResponse['timing']>(null);
  const [validation, setValidation] =
    useState<GenerateLabResponse['validation']>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateLab = async (input: LabGenerationInput) => {
    setIsLoading(true);
    setError(null);
    setGeneratedLab(null);

    try {
      const response = await fetch('/api/generate-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      const data: GenerateLabResponse = await response.json();

      if (!data.success) {
        setError(data.error || 'Failed to generate lab');
      } else {
        setGeneratedLab(data.lab || null);
        setTiming(data.timing || null);
        setValidation(data.validation || null);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(`Error: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Lab Generator - AI-Powered Hands-On Lab Creator</title>
        <meta
          name="description"
          content="Generate comprehensive hands-on labs for Azure, Kubernetes, Terraform, and more using AI"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="container">
        <header className="header">
          <h1>🚀 Lab Generator</h1>
          <p>
            Create comprehensive hands-on labs for any technology using AI
          </p>
        </header>

        <div className="content-grid">
          <div className="form-section">
            <LabForm onSubmit={handleGenerateLab} isLoading={isLoading} />

            {error && (
              <div className="error-message">
                <strong>Error:</strong> {error}
              </div>
            )}

            <div className="info-card">
              <h3>Supported Technologies</h3>
              <ul>
                <li>Azure (Functions, App Service, AKS, etc.)</li>
                <li>Kubernetes & Container Orchestration</li>
                <li>Terraform & Infrastructure as Code</li>
                <li>GitHub Copilot & AI Tools</li>
                <li>Cloud Platforms (AWS, GCP, Azure)</li>
                <li>DevOps & CI/CD Pipelines</li>
                <li>And more...</li>
              </ul>
            </div>

            <div className="info-card">
              <h3>Lab Includes</h3>
              <ul>
                <li>✓ Learning Objectives</li>
                <li>✓ Architecture Overview</li>
                <li>✓ Setup Instructions</li>
                <li>✓ Hands-On Steps</li>
                <li>✓ Validation Checklist</li>
                <li>✓ Troubleshooting Guide</li>
                <li>✓ Cleanup Procedures</li>
                <li>✓ Assessment Quiz</li>
              </ul>
            </div>
          </div>

          {generatedLab && (
            <div className="results-section">
              <LabDisplay lab={generatedLab} timing={timing} validation={validation} />
            </div>
          )}

          {!generatedLab && !isLoading && (
            <div className="placeholder-section">
              <div className="placeholder">
                <p>👈 Fill in the form to generate a lab</p>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="placeholder-section">
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Generating your lab...</p>
                <p className="loading-detail">
                  This may take a minute as we generate all sections
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <style jsx global>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
            'Helvetica Neue', Arial, sans-serif;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          min-height: 100vh;
          color: #333;
        }

        main {
          min-height: 100vh;
          padding: 40px 20px;
        }
      `}</style>

      <style jsx>{`
        .container {
          max-width: 1400px;
          margin: 0 auto;
        }

        .header {
          text-align: center;
          margin-bottom: 40px;
          color: white;
        }

        .header h1 {
          font-size: 42px;
          margin-bottom: 8px;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .header p {
          font-size: 18px;
          opacity: 0.95;
        }

        .content-grid {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 32px;
          align-items: flex-start;
        }

        .form-section,
        .results-section,
        .placeholder-section {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .error-message {
          padding: 16px;
          background: #fee2e2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          color: #991b1b;
          font-size: 14px;
        }

        .info-card {
          padding: 20px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .info-card h3 {
          margin-bottom: 12px;
          color: #667eea;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .info-card ul {
          list-style: none;
          padding: 0;
        }

        .info-card li {
          padding: 6px 0;
          color: #6b7280;
          font-size: 13px;
        }

        .placeholder-section {
          justify-content: center;
          align-items: center;
        }

        .placeholder {
          padding: 60px 40px;
          background: white;
          border-radius: 8px;
          text-align: center;
          color: #9ca3af;
          font-size: 18px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .loading-spinner {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 40px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #e5e7eb;
          border-top-color: #667eea;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .loading-spinner p {
          color: #6b7280;
          margin: 8px 0 0 0;
        }

        .loading-detail {
          font-size: 13px;
          color: #9ca3af;
        }

        @media (max-width: 1024px) {
          .content-grid {
            grid-template-columns: 1fr;
          }

          .header h1 {
            font-size: 32px;
          }
        }
      `}</style>
    </>
  );
}
