# Architecture — Multi-language Code Review Assistant

## Overview

The system is a multi-agent code review pipeline built on OpenClaw, using MiMo-v2.5-pro as the primary reasoning engine with Claude Sonnet 4 and DeepSeek V3 as fallback models.

## Design Principles

1. **Parallel Agent Execution**: Independent agents run concurrently via `Promise.all`
2. **Multi-layer Reasoning**: Each agent uses a 4-layer reasoning chain (pattern → cross-file → contextual → AI deep)
3. **Automatic Model Fallback**: MiMo → Claude → DeepSeek chain ensures 99.9% availability
4. **Deduplication**: Issues found by multiple agents are merged by file+line+ruleId

## Agent Architecture

### Orchestrator (engine.ts)
- Loads files and detects languages
- Manages parallel agent execution
- Deduplicates cross-agent findings
- Computes final score and verdict

### Syntax Analyzer
- Layer 1: AST parsing and syntax validation
- Layer 2: Type-system consistency
- Layer 3: Import/export graph resolution
- Layer 4: Language-specific deep analysis

### Security Scanner
- Layer 1: Pattern-based static scanning (7 vulnerability categories)
- Layer 2: Data-flow taint analysis
- Layer 3: Dependency CVE audit
- Layer 4: AI-powered logic vulnerability review

### Performance Analyzer
- Layer 1: Anti-pattern detection (sync I/O, N+1, memory leaks)
- Layer 2: Cyclomatic complexity analysis
- Layer 3: Resource usage analysis
- Layer 4: AI optimization suggestions

### Style Checker
- Layer 1: Naming convention enforcement
- Layer 2: Code organization (SRP, file/function length)
- Layer 3: Documentation completeness
- Layer 4: Best practices review

## Data Flow

```
Files → Language Detection → Agent Pool (parallel) → Issue Aggregation → Dedup → Scoring → Output
```

## Model Usage

| Stage | Model | Purpose |
|-------|-------|---------|
| Pattern analysis | MiMo-v2.5-pro | Fast, accurate pattern matching |
| Deep reasoning | MiMo-v2.5-pro | Multi-step logical analysis |
| Fallback | Claude Sonnet 4 | When MiMo is unavailable |
| Fallback | DeepSeek V3 | Secondary fallback |

## Output Formats

- **JSON**: Machine-readable result with all issues and metrics
- **PR Comment**: GitHub-compatible markdown for automated review comments
- **Console**: Human-readable terminal output with color coding
