/**
 * PR Comment Formatter
 * Generates GitHub PR comments from review results
 */

import { ReviewResult, ReviewIssue, Severity } from '../types';

const SEVERITY_EMOJI: Record<Severity, string> = {
  critical: '🔴',
  major: '🟠',
  minor: '🟡',
  info: '🔵',
};

export class PRCommentFormatter {
  /**
   * Generate a full PR comment body
   */
  format(result: ReviewResult): string {
    const lines: string[] = [];

    // Header
    lines.push('## 🔍 Code Review — Multi-language Code Review Assistant');
    lines.push('');
    lines.push(`**Score: ${result.summary.overallScore}/100** | Verdict: **${result.summary.verdict.toUpperCase()}**`);
    lines.push('');

    // Summary table
    lines.push('| Severity | Count |');
    lines.push('|----------|-------|');
    lines.push(`| 🔴 Critical | ${result.summary.criticalCount} |`);
    lines.push(`| 🟠 Major | ${result.summary.majorCount} |`);
    lines.push(`| 🟡 Minor | ${result.summary.minorCount} |`);
    lines.push(`| 🔵 Info | ${result.summary.infoCount} |`);
    lines.push('');

    // Agent breakdown
    lines.push('### Agent Reports');
    lines.push('');
    for (const report of result.agentReports) {
      const icon = report.status === 'success' ? '✅' : report.status === 'error' ? '❌' : '⏭️';
      lines.push(`- ${icon} **${report.agent}**: ${report.issuesFound} issues in ${report.duration}ms`);
    }
    lines.push('');

    // Issues by file
    if (result.issues.length > 0) {
      lines.push('### Issues');
      lines.push('');

      const byFile = this.groupByFile(result.issues);
      for (const [file, issues] of Object.entries(byFile)) {
        lines.push(`<details><summary><b>${file}</b> (${issues.length} issues)</summary>\n`);
        for (const issue of issues) {
          lines.push(`${SEVERITY_EMOJI[issue.severity]} **L${issue.line}** [${issue.ruleId}] ${issue.message}`);
          lines.push(`> ${issue.suggestion}\n`);
        }
        lines.push('</details>\n');
      }
    }

    // Footer
    lines.push('---');
    lines.push(`*Reviewed by Multi-language Code Review Assistant | ${result.metrics.filesAnalyzed} files, ${result.metrics.linesAnalyzed} lines in ${result.metrics.duration}ms*`);
    lines.push(`*Model: ${result.metrics.modelUsed} | Tokens: ~${result.metrics.tokensUsed}*`);

    return lines.join('\n');
  }

  private groupByFile(issues: ReviewIssue[]): Record<string, ReviewIssue[]> {
    const groups: Record<string, ReviewIssue[]> = {};
    for (const issue of issues) {
      if (!groups[issue.file]) groups[issue.file] = [];
      groups[issue.file].push(issue);
    }
    return groups;
  }
}
