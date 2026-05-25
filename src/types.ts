/**
 * Core type definitions for the Multi-language Code Review Assistant
 */

export type SupportedLanguage =
  | 'typescript'
  | 'javascript'
  | 'python'
  | 'go'
  | 'rust'
  | 'java'
  | 'cpp'
  | 'ruby';

export type Severity = 'critical' | 'major' | 'minor' | 'info';

export type AgentRole =
  | 'orchestrator'
  | 'syntax-analyzer'
  | 'security-scanner'
  | 'perf-analyzer'
  | 'style-checker';

export interface ReviewIssue {
  id: string;
  file: string;
  line: number;
  column: number;
  severity: Severity;
  category: string;
  message: string;
  suggestion: string;
  agent: AgentRole;
  confidence: number; // 0-100
  ruleId: string;
}

export interface ReviewResult {
  issues: ReviewIssue[];
  summary: ReviewSummary;
  metrics: ReviewMetrics;
  agentReports: AgentReport[];
}

export interface ReviewSummary {
  totalIssues: number;
  criticalCount: number;
  majorCount: number;
  minorCount: number;
  infoCount: number;
  overallScore: number; // 0-100
  verdict: 'pass' | 'warning' | 'fail';
}

export interface ReviewMetrics {
  filesAnalyzed: number;
  linesAnalyzed: number;
  duration: number; // ms
  tokensUsed: number;
  modelUsed: string;
}

export interface AgentReport {
  agent: AgentRole;
  status: 'success' | 'error' | 'skipped';
  issuesFound: number;
  duration: number;
  reasoning: ReasoningStep[];
}

export interface ReasoningStep {
  layer: number;
  description: string;
  findings: string[];
  score: number;
  decision: string;
}

export interface FileInput {
  path: string;
  content: string;
  language: SupportedLanguage;
}

export interface PipelineConfig {
  model: string;
  fallbackModels: string[];
  maxConcurrency: number;
  timeout: number;
  enableReasoningChain: boolean;
  severityThreshold: Severity;
}
