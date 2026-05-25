/**
 * Test Runner / Validation Logic
 * Validates review results and agent outputs
 */

import { ReviewResult, AgentReport } from '../types';

export interface ValidationResult {
  passed: boolean;
  checks: CheckResult[];
}

export interface CheckResult {
  name: string;
  passed: boolean;
  message: string;
}

export class TestRunner {
  /**
   * Validate a review result against expected criteria
   */
  validate(result: ReviewResult, expected: Partial<{
    minScore: number;
    maxCritical: number;
    requiredAgents: string[];
    maxDuration: number;
  }> = {}): ValidationResult {
    const checks: CheckResult[] = [];

    // Check overall score
    const minScore = expected.minScore ?? 60;
    checks.push({
      name: 'Overall score meets threshold',
      passed: result.summary.overallScore >= minScore,
      message: `Score: ${result.summary.overallScore}/100 (threshold: ${minScore})`,
    });

    // Check critical issues
    const maxCritical = expected.maxCritical ?? 0;
    checks.push({
      name: 'Critical issues within limit',
      passed: result.summary.criticalCount <= maxCritical,
      message: `Critical: ${result.summary.criticalCount} (max: ${maxCritical})`,
    });

    // Check all agents ran
    const requiredAgents = expected.requiredAgents ?? [
      'syntax-analyzer', 'security-scanner', 'perf-analyzer', 'style-checker',
    ];
    const ranAgents = result.agentReports.map(r => r.agent);
    const missingAgents = requiredAgents.filter(a => !ranAgents.includes(a as any));
    checks.push({
      name: 'All required agents executed',
      passed: missingAgents.length === 0,
      message: missingAgents.length === 0
        ? `All ${requiredAgents.length} agents ran successfully`
        : `Missing agents: ${missingAgents.join(', ')}`,
    });

    // Check all agents succeeded
    const failedAgents = result.agentReports.filter(r => r.status === 'error');
    checks.push({
      name: 'No agent failures',
      passed: failedAgents.length === 0,
      message: failedAgents.length === 0
        ? 'All agents completed without errors'
        : `Failed agents: ${failedAgents.map(r => r.agent).join(', ')}`,
    });

    // Check reasoning chains exist
    const agentsWithReasoning = result.agentReports.filter(r => r.reasoning.length >= 3);
    checks.push({
      name: 'Reasoning chains present (≥3 layers)',
      passed: agentsWithReasoning.length >= 1,
      message: `${agentsWithReasoning.length} agents have multi-layer reasoning chains`,
    });

    // Check duration
    const maxDuration = expected.maxDuration ?? 60_000;
    checks.push({
      name: 'Pipeline completed within time limit',
      passed: result.metrics.duration <= maxDuration,
      message: `Duration: ${result.metrics.duration}ms (max: ${maxDuration}ms)`,
    });

    return {
      passed: checks.every(c => c.passed),
      checks,
    };
  }

  /**
   * Print validation results
   */
  printResults(result: ValidationResult): void {
    console.log('\n━━━━━━━━━━━━━━━━━━ VALIDATION ━━━━━━━━━━━━━━━━━━');
    for (const check of result.checks) {
      const icon = check.passed ? '✅' : '❌';
      console.log(`  ${icon} ${check.name}: ${check.message}`);
    }
    console.log(`\n  Overall: ${result.passed ? '✅ PASSED' : '❌ FAILED'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  }
}
