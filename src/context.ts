/**
 * Shared context for multi-agent collaboration
 * Provides a thread-safe state store across all agents in a pipeline run
 */

import { ReviewIssue, AgentReport, FileInput, PipelineConfig } from './types';

export class PipelineContext {
  private issues: ReviewIssue[] = [];
  private agentReports: AgentReport[] = [];
  private startTime: number;
  private _config: PipelineConfig;

  constructor(config: PipelineConfig) {
    this._config = config;
    this.startTime = Date.now();
  }

  get config(): PipelineConfig {
    return this._config;
  }

  addIssue(issue: ReviewIssue): void {
    this.issues.push(issue);
  }

  addIssues(issues: ReviewIssue[]): void {
    this.issues.push(...issues);
  }

  getIssues(): ReviewIssue[] {
    return [...this.issues];
  }

  addAgentReport(report: AgentReport): void {
    this.agentReports.push(report);
  }

  getAgentReports(): AgentReport[] {
    return [...this.agentReports];
  }

  getDuration(): number {
    return Date.now() - this.startTime;
  }

  getCriticalIssues(): ReviewIssue[] {
    return this.issues.filter(i => i.severity === 'critical');
  }

  getIssuesByAgent(agent: string): ReviewIssue[] {
    return this.issues.filter(i => i.agent === agent);
  }

  /**
   * Deduplicate issues that overlap across agents
   */
  deduplicateIssues(): void {
    const seen = new Set<string>();
    this.issues = this.issues.filter(issue => {
      const key = `${issue.file}:${issue.line}:${issue.ruleId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
}

/**
 * Detect programming language from file extension
 */
export function detectLanguage(filePath: string): FileInput['language'] | null {
  const ext = filePath.split('.').pop()?.toLowerCase();
  const map: Record<string, FileInput['language']> = {
    ts: 'typescript', tsx: 'typescript',
    js: 'javascript', jsx: 'javascript',
    py: 'python',
    go: 'go',
    rs: 'rust',
    java: 'java',
    cpp: 'cpp', cc: 'cpp', cxx: 'cpp', c: 'cpp', h: 'cpp',
    rb: 'ruby',
  };
  return map[ext || ''] || null;
}
