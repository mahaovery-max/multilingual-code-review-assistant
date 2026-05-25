#!/usr/bin/env node
/**
 * CLI Entry Point — Multi-language Code Review Assistant
 *
 * Usage:
 *   mcra review <files...>       Run code review on specified files
 *   mcra review --dir <path>     Run review on all supported files in directory
 *   mcra report <output.json>    Generate human-readable report from JSON result
 */

import { ReviewEngine } from './engine';
import { PipelineConfig } from './types';
import * as path from 'path';
import * as fs from 'fs';
import * as glob from 'glob';

const DEFAULT_CONFIG: PipelineConfig = {
  model: 'mimo-v2.5-pro',
  fallbackModels: ['claude-sonnet-4', 'deepseek-v3'],
  maxConcurrency: 4,
  timeout: 120_000,
  enableReasoningChain: true,
  severityThreshold: 'info',
};

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === '--help' || command === '-h') {
    printHelp();
    process.exit(0);
  }

  if (command === 'review') {
    await runReview(args.slice(1));
  } else if (command === 'report') {
    generateReport(args[1]);
  } else {
    console.error(`Unknown command: ${command}`);
    printHelp();
    process.exit(1);
  }
}

async function runReview(args: string[]) {
  let files: string[] = [];

  // Parse --dir flag
  const dirIdx = args.indexOf('--dir');
  if (dirIdx !== -1 && args[dirIdx + 1]) {
    const dir = path.resolve(args[dirIdx + 1]);
    const exts = ['ts', 'js', 'py', 'go', 'rs', 'java', 'cpp', 'rb'];
    for (const ext of exts) {
      const found = glob.sync(`**/*.${ext}`, { cwd: dir, absolute: true, ignore: ['**/node_modules/**', '**/dist/**'] });
      files.push(...found);
    }
  } else {
    files = args.filter(a => !a.startsWith('--')).map(f => path.resolve(f));
  }

  if (files.length === 0) {
    console.error('No files specified. Use: mcra review <files...> or mcra review --dir <path>');
    process.exit(1);
  }

  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║   Multi-language Code Review Assistant                  ║');
  console.log('║   Powered by OpenClaw + MiMo-v2.5-pro                  ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log();

  const config = { ...DEFAULT_CONFIG };
  const engine = new ReviewEngine(config);
  const result = await engine.run(files);

  // Output summary
  console.log();
  console.log('━━━━━━━━━━━━━━━━━━━ REVIEW SUMMARY ━━━━━━━━━━━━━━━━━━━');
  console.log(`  Overall Score:    ${result.summary.overallScore}/100`);
  console.log(`  Verdict:          ${result.summary.verdict.toUpperCase()}`);
  console.log(`  Total Issues:     ${result.summary.totalIssues}`);
  console.log(`    Critical:       ${result.summary.criticalCount}`);
  console.log(`    Major:          ${result.summary.majorCount}`);
  console.log(`    Minor:          ${result.summary.minorCount}`);
  console.log(`    Info:           ${result.summary.infoCount}`);
  console.log(`  Files Analyzed:   ${result.metrics.filesAnalyzed}`);
  console.log(`  Lines Analyzed:   ${result.metrics.linesAnalyzed}`);
  console.log(`  Duration:         ${result.metrics.duration}ms`);
  console.log(`  Model:            ${result.metrics.modelUsed}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // Save JSON result
  const outputPath = path.resolve('review-result.json');
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`\nDetailed result saved to: ${outputPath}`);
}

function generateReport(jsonPath: string) {
  if (!jsonPath || !fs.existsSync(jsonPath)) {
    console.error('Please provide a valid JSON result file path');
    process.exit(1);
  }

  const result = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  console.log('\n# Code Review Report\n');
  console.log(`**Score: ${result.summary.overallScore}/100** | Verdict: **${result.summary.verdict}**\n`);
  console.log(`## Issues (${result.summary.totalIssues})\n`);

  for (const issue of result.issues) {
    const icon = issue.severity === 'critical' ? '🔴' : issue.severity === 'major' ? '🟠' : issue.severity === 'minor' ? '🟡' : '🔵';
    console.log(`${icon} **${issue.severity.toUpperCase()}** \`${issue.file}:${issue.line}\` — ${issue.message}`);
    console.log(`   ↳ ${issue.suggestion} (${issue.agent}, confidence: ${issue.confidence}%)\n`);
  }
}

function printHelp() {
  console.log(`
Multi-language Code Review Assistant
Powered by OpenClaw + MiMo-v2.5-pro

Usage:
  mcra review <files...>         Run code review on specified files
  mcra review --dir <path>       Run review on all files in directory
  mcra report <result.json>      Generate human-readable report

Options:
  --dir <path>     Scan directory for supported files
  --help, -h       Show this help message

Supported Languages:
  TypeScript, JavaScript, Python, Go, Rust, Java, C/C++, Ruby
  `);
}

main().catch(err => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
