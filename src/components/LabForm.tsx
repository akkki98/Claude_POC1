/**
 * Lab Form Component
 * Input form for lab generation parameters
 */

import React, { useState } from 'react';
import { LabGenerationInput } from '@/lib/anthropic';

interface LabFormProps {
  onSubmit: (input: LabGenerationInput) => void;
  isLoading?: boolean;
}

export const LabForm: React.FC<LabFormProps> = ({
  onSubmit,
  isLoading = false,
}) => {
  const [topic, setTopic] = useState('Azure Functions');
  const [audience, setAudience] = useState('Intermediate');
  const [duration, setDuration] = useState(90);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ topic, audience, duration });
  };

  return (
    <form onSubmit={handleSubmit} className="lab-form">
      <div className="form-group">
        <label htmlFor="topic">Lab Topic *</label>
        <input
          id="topic"
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., Azure Functions, Kubernetes, Terraform"
          required
          disabled={isLoading}
        />
        <small>Enter the technology or topic for the lab</small>
      </div>

      <div className="form-group">
        <label htmlFor="audience">Target Audience *</label>
        <select
          id="audience"
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
          required
          disabled={isLoading}
        >
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
          <option value="Expert">Expert</option>
        </select>
        <small>Select the experience level of lab participants</small>
      </div>

      <div className="form-group">
        <label htmlFor="duration">Duration (minutes) *</label>
        <input
          id="duration"
          type="number"
          value={duration}
          onChange={(e) => setDuration(parseInt(e.target.value))}
          min="30"
          max="480"
          step="15"
          required
          disabled={isLoading}
        />
        <small>Lab duration (30-480 minutes)</small>
      </div>

      <button type="submit" disabled={isLoading} className="submit-button">
        {isLoading ? 'Generating Lab...' : 'Generate Lab'}
      </button>

      <style jsx>{`
        .lab-form {
          display: grid;
          gap: 24px;
          padding: 24px;
          background: white;
          border-radius: 8px;
          border: 1px solid #e0e0e0;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        label {
          font-weight: 600;
          color: #1f2937;
          font-size: 14px;
        }

        input,
        select {
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          font-size: 14px;
          font-family: inherit;
          transition: border-color 0.2s;
        }

        input:focus,
        select:focus {
          outline: none;
          border-color: #1a73e8;
          box-shadow: 0 0 0 3px rgba(26, 115, 232, 0.1);
        }

        input:disabled,
        select:disabled {
          background-color: #f5f5f5;
          cursor: not-allowed;
        }

        small {
          color: #6b7280;
          font-size: 12px;
        }

        .submit-button {
          padding: 12px 24px;
          background-color: #1a73e8;
          color: white;
          border: none;
          border-radius: 4px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s;
          margin-top: 12px;
        }

        .submit-button:hover:not(:disabled) {
          background-color: #1557b0;
        }

        .submit-button:disabled {
          background-color: #ccc;
          cursor: not-allowed;
        }
      `}</style>
    </form>
  );
};
