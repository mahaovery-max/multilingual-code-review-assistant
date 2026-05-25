/**
 * Tests for Syntax Analyzer Agent
 */

import { SyntaxAnalyzerAgent } from '../src/agents/syntax-analyzer';
import { AIService } from '../src/services/ai-service';
import { FileInput } from '../src/types';

describe('SyntaxAnalyzerAgent', () => {
  let agent: SyntaxAnalyzerAgent;
  let ai: AIService;

  beforeEach(() => {
    ai = new AIService('mimo-v2.5-pro', ['claude-sonnet-4', 'deepseek-v3']);
    agent = new SyntaxAnalyzerAgent(ai);
  });

  it('should analyze TypeScript files and return issues', async () => {
    const files: FileInput[] = [
      {
        path: 'test.ts',
        content: `
const x: any = getValue();
const y: any = processSomething(x);
function processSomething(input: any): any {
  return input;
}
`,
        language: 'typescript',
      },
    ];

    const result = await agent.analyze(files);

    expect(result.report.agent).toBe('syntax-analyzer');
    expect(result.report.status).toBe('success');
    expect(result.report.reasoning.length).toBe(4);
    expect(result.issues.length).toBeGreaterThan(0);
    expect(result.issues[0].ruleId).toBe('no-explicit-any');
  });

  it('should return clean result for well-typed code', async () => {
    const files: FileInput[] = [
      {
        path: 'clean.ts',
        content: `
interface User {
  id: number;
  name: string;
}

function getUser(id: number): User {
  return { id, name: 'test' };
}
`,
        language: 'typescript',
      },
    ];

    const result = await agent.analyze(files);

    expect(result.report.status).toBe('success');
    expect(result.report.reasoning.length).toBe(4);
  });

  it('should have 4 reasoning layers', async () => {
    const files: FileInput[] = [
      { path: 'a.ts', content: 'const x = 1;', language: 'typescript' },
    ];

    const result = await agent.analyze(files);

    expect(result.report.reasoning).toHaveLength(4);
    expect(result.report.reasoning[0].layer).toBe(1);
    expect(result.report.reasoning[0].description).toContain('Parse-level');
    expect(result.report.reasoning[3].layer).toBe(4);
    expect(result.report.reasoning[3].description).toContain('deep analysis');
  });

  it('should handle multiple files', async () => {
    const files: FileInput[] = [
      { path: 'a.ts', content: 'const x: any = 1;', language: 'typescript' },
      { path: 'b.py', content: 'x = 1', language: 'python' },
      { path: 'c.go', content: 'package main', language: 'go' },
    ];

    const result = await agent.analyze(files);
    expect(result.report.status).toBe('success');
    expect(result.report.duration).toBeGreaterThan(0);
  });
});
