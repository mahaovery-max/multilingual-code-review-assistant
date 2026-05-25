# AGENTS.md — OpenClaw Agent Configuration

## Pipeline: multilingual-code-review-assistant

Multi-agent code review pipeline supporting 8 programming languages with 4 specialized analysis agents.

### Agents

| Agent | Role | Model | Reasoning Layers | Priority |
|-------|------|-------|-----------------|----------|
| syntax-analyzer | Type safety, syntax validation, import graph | mimo-v2.5-pro | 4 | P1 |
| security-scanner | Vulnerability detection, taint analysis, CVE check | mimo-v2.5-pro | 4 | P1 |
| perf-analyzer | Anti-patterns, complexity, resource usage | mimo-v2.5-pro | 4 | P2 |
| style-checker | Naming, organization, documentation, best practices | mimo-v2.5-pro | 4 | P3 |

### Execution Flow

```
┌─────────────────────────────────────────────────────┐
│                   Pipeline Start                     │
│              Load files, detect language             │
└──────────────────────┬──────────────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         │             │             │              │
    ┌────▼────┐  ┌─────▼─────┐ ┌────▼────┐  ┌─────▼─────┐
    │ Syntax  │  │ Security  │ │  Perf   │  │   Style   │
    │Analyzer │  │  Scanner  │ │Analyzer │  │  Checker  │
    │(4-layer)│  │ (4-layer) │ │(4-layer)│  │ (4-layer) │
    └────┬────┘  └─────┬─────┘ └────┬────┘  └─────┬─────┘
         │             │             │              │
         └─────────────┼─────────────┘              │
                       │                             │
                ┌──────▼──────┐                      │
                │ Orchestrator│◄─────────────────────┘
                │ Dedup & Syn │
                └──────┬──────┘
                       │
                ┌──────▼──────┐
                │   Result    │
                │  (JSON +    │
                │  PR Comment)│
                └─────────────┘
```

### Model Configuration

- **Primary**: MiMo-v2.5-pro (小米旗舰推理模型)
- **Fallback 1**: Claude Sonnet 4 (Anthropic, 强推理)
- **Fallback 2**: DeepSeek V3 (国产强推理)

### Reasoning Chain

Each agent uses a 4-layer reasoning chain:

1. **Layer 1**: Fast pattern matching / static analysis
2. **Layer 2**: Cross-file analysis / data flow
3. **Layer 3**: Contextual reasoning / dependency resolution
4. **Layer 4**: AI-powered deep review with LLM
