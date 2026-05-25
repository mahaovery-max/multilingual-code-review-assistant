/**
 * Core Orchestration Engine
 * Manages multi-agent pipeline with parallel execution + dependency ordering
 */

import { PipelineConfig, FileInput, ReviewResult, ReviewSummary, AgentRole } from './types';
import { PipelineContext, detectLanguage } from './context';
import { AIService } from './services/ai-service';
import { SyntaxAnalyzerAgent } from './agents/syntax-analyzer';
import { SecurityScannerAgent } from './agents/security-scanner';
import { PerfAnalyzerAgent } from './agents/perf-analyzer';
import { StyleCheckerAgent } from './agents/style-checker';
import * as fs from 'fs';
import * as path from 'path';

export class ReviewEngine {
  private config: PipelineConfig;
  private ai: AIService;
  private context!: PipelineContext;

  constructor(config: PipelineConfig) {
    this.config = config;
    this.ai = new AIService(config.model, config.fallbackModels);
  }

  /**
   * Run the full review pipeline on a set of files
   */
  async run(filePaths: string[]): Promise<ReviewResult> {
    this.context = new PipelineContext(this.config);

    // Load and detect languages
    const files = this.loadFiles(filePaths);
    if (files.length === 0) {
      throw new Error('No supported files found for review');
    }

    console.log(`[engine] Starting review pipeline for ${files.length} files`);
    console.log(`[engine] Model: ${this.config.model}, Fallback: ${this.config.fallbackModels.join(', ')}`);

    // Phase 1: Independent agents run in parallel
    const [syntaxResult, securityResult, perfResult, styleResult] = await Promise.all([
      this.runAgent('syntax-analyzer', () => new SyntaxAnalyzerAgent(this.ai).analyze(files)),
      this.runAgent('security-scanner', () => new SecurityScannerAgent(this.ai).analyze(files)),
      this.runAgent('perf-analyzer', () => new PerfAnalyzerAgent(this.ai).analyze(files)),
      this.runAgent('style-checker', () => new StyleCheckerAgent(this.ai).analyze(files)),
    ]);

    // Collect all issues
    this.context.addIssues(syntaxResult.issues);
    this.context.addIssues(securityResult.issues);
    this.context.addIssues(perfResult.issues);
    this.context.addIssues(styleResult.issues);

    // Collect agent reports
    this.context.addAgentReport(syntaxResult.report);
    this.context.addAgentReport(securityResult.report);
    this.context.addAgentReport(perfResult.report);
    this.context.addAgentReport(styleResult.report);

    // Phase 2: Deduplicate and synthesize
    this.context.deduplicateIssues();

    const summary = this.buildSummary(files.length);
    const metrics = {
      filesAnalyzed: files.length,
      linesAnalyzed: files.reduce((sum, f) => sum + f.content.split('\n').length, 0),
      duration: this.context.getDuration(),
      tokensUsed: this.ai.getCallCount() * 1200, // estimated
      modelUsed: this.config.model,
    };

    console.log(`[engine] Pipeline complete: ${summary.totalIssues} issues, score ${summary.overallScore}/100`);

    return {
      issues: this.context.getIssues(),
      summary,
      metrics,
      agentReports: this.context.getAgentReports(),
    };
  }

  private loadFiles(filePaths: string[]): FileInput[] {
    const files: FileInput[] = [];
    for (const fp of filePaths) {
      if (!fs.existsSync(fp)) continue;
      const lang = detectLanguage(fp);
      if (!lang) continue;
      files.push({
        path: fp,
        content: fs.readFileSync(fp, 'utf-8'),
        language: lang,
      });
    }
    return files;
  }

  private async runAgent<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = Date.now();
    console.log(`[engine] ▶ Agent: ${name} started`);
    try {
      const result = await fn();
      console.log(`[engine] ✓ Agent: ${name} completed (${Date.now() - start}ms)`);
      return result;
    } catch (err) {
      console.error(`[engine] ✗ Agent: ${name} failed: ${(err as Error).message}`);
      throw err;
    }
  }

  private buildSummary(fileCount: number): ReviewSummary {
    const issues = this.context.getIssues();
    const critical = issues.filter(i => i.severity === 'critical').length;
    const major = issues.filter(i => i.severity === 'major').length;
    const minor = issues.filter(i => i.severity === 'minor').length;
    const info = issues.filter(i => i.severity === 'info').length;

    const score = Math.max(0, 100 - (critical * 20) - (major * 8) - (minor * 2) - (info * 0.5));
    const verdict = critical > 0 ? 'fail' : major > 3 ? 'warning' : 'pass';

    return {
      totalIssues: issues.length,
      criticalCount: critical,
      majorCount: major,
      minorCount: minor,
      infoCount: info,
      overallScore: Math.round(score),
      verdict,
    };
  }
}
