/**
 * Agent Configuration — Multi-language Code Review Assistant
 * Primary model: MiMo-v2.5-pro | Fallback: Claude Sonnet 4, DeepSeek V3
 */

export const agentConfig = {
  // Pipeline-level settings
  pipeline: {
    name: 'multilingual-code-review-assistant',
    version: '1.0.0',
    maxConcurrency: 4,
    timeout: 120_000,
    enableReasoningChain: true,
  },

  // Model configuration — MiMo as primary
  model: {
    primary: 'mimo-v2.5-pro',
    fallback: ['claude-sonnet-4', 'deepseek-v3'],
    temperature: 0.1,
    maxTokens: 4096,
  },

  // Agent definitions
  agents: {
    'syntax-analyzer': {
      role: 'syntax-analyzer',
      description: 'Multi-layer syntax and type checking across 8 languages',
      model: 'mimo-v2.5-pro',
      reasoningLayers: 4,
      enabled: true,
      priority: 1,
    },
    'security-scanner': {
      role: 'security-scanner',
      description: 'Vulnerability detection with taint analysis and pattern scanning',
      model: 'mimo-v2.5-pro',
      reasoningLayers: 4,
      enabled: true,
      priority: 1,
    },
    'perf-analyzer': {
      role: 'perf-analyzer',
      description: 'Performance anti-pattern detection and optimization suggestions',
      model: 'mimo-v2.5-pro',
      reasoningLayers: 4,
      enabled: true,
      priority: 2,
    },
    'style-checker': {
      role: 'style-checker',
      description: 'Code style, naming conventions, and best practices enforcement',
      model: 'mimo-v2.5-pro',
      reasoningLayers: 4,
      enabled: true,
      priority: 3,
    },
  },

  // Execution strategy
  execution: {
    // Phase 1: All independent agents run in parallel
    phase1: ['syntax-analyzer', 'security-scanner', 'perf-analyzer', 'style-checker'],
    // Phase 2: Synthesis and deduplication
    phase2: 'orchestrator',
  },
};
