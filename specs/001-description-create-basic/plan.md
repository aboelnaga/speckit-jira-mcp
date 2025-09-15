# Implementation Plan: Basic MCP Server for Jira and Confluence Data Orchestration

**Branch**: `001-description-create-basic` | **Date**: 2024-12-19 | **Spec**: [link]
**Input**: Feature specification from `/specs/001-description-create-basic/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
4. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
5. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, or `GEMINI.md` for Gemini CLI).
6. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
7. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
8. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Create a Model Context Protocol (MCP) server using Node.js and TypeScript that orchestrates data from Jira and Confluence APIs. The server will use stdio transport to receive tool calls and return structured story context data, following MCP protocol standards with environment-based configuration and graceful error handling.

## Technical Context
**Language/Version**: TypeScript 5.0+, Node.js 18+  
**Primary Dependencies**: @modelcontextprotocol/sdk, @atlassian/jira-rest-api, @atlassian/confluence-rest-api  
**Storage**: N/A (stateless server)  
**Testing**: Jest, @types/jest, ts-jest  
**Target Platform**: Node.js runtime (cross-platform)  
**Project Type**: single (MCP server library)  
**Performance Goals**: <500ms response time for tool calls, support 10+ concurrent requests  
**Constraints**: Must follow MCP protocol standards, use existing Atlassian MCP servers as data sources, support graceful error handling  
**Scale/Scope**: Single MCP server instance, 1-5 tools, environment-based configuration

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Simplicity**:
- Projects: [1] (mcp-server only)
- Using framework directly? (yes, @modelcontextprotocol/sdk directly)
- Single data model? (yes, unified StoryContext model)
- Avoiding patterns? (no Repository/UoW - stateless server)

**Architecture**:
- EVERY feature as library? (yes, MCP server as library)
- Libraries listed: [mcp-server: MCP protocol implementation with Jira/Confluence orchestration]
- CLI per library: [mcp-server --help/--version/--config]
- Library docs: llms.txt format planned? (yes, for MCP tool documentation)

**Testing (NON-NEGOTIABLE)**:
- RED-GREEN-Refactor cycle enforced? (yes)
- Git commits show tests before implementation? (yes)
- Order: Contract→Integration→E2E→Unit strictly followed? (yes)
- Real dependencies used? (yes, actual MCP protocol, mock Atlassian APIs)
- Integration tests for: MCP protocol compliance, tool registration, error handling
- FORBIDDEN: Implementation before test, skipping RED phase

**Observability**:
- Structured logging included? (yes, using winston or similar)
- Frontend logs → backend? (N/A - stdio transport)
- Error context sufficient? (yes, detailed error context for debugging)

**Versioning**:
- Version number assigned? (1.0.0)
- BUILD increments on every change? (yes)
- Breaking changes handled? (yes, semantic versioning)

## Project Structure

### Documentation (this feature)
```
specs/001-description-create-basic/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Single project (DEFAULT)
src/
├── models/
│   ├── StoryContext.ts
│   ├── JiraIssue.ts
│   └── ConfluencePage.ts
├── services/
│   ├── MCPToolRegistry.ts
│   ├── JiraService.ts
│   └── ConfluenceService.ts
├── tools/
│   ├── GetStoryContextTool.ts
│   └── SearchIssuesTool.ts
├── server/
│   └── MCPServer.ts
└── cli/
    └── index.ts

tests/
├── contract/
│   ├── mcp-protocol.test.ts
│   └── tool-registration.test.ts
├── integration/
│   ├── jira-service.test.ts
│   ├── confluence-service.test.ts
│   └── mcp-server.test.ts
└── unit/
    ├── models/
    ├── services/
    └── tools/

package.json
tsconfig.json
jest.config.js
.env.example
```

**Structure Decision**: DEFAULT to Option 1 (single project) - MCP server library

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - Authentication method for Jira/Confluence APIs
   - Specific story context data fields
   - Concurrency handling requirements
   - MCP protocol tool registration patterns
   - Error handling strategies for external API failures

2. **Generate and dispatch research agents**:
   ```
   Task: "Research MCP protocol authentication patterns and best practices"
   Task: "Research Atlassian API authentication methods (API tokens vs OAuth)"
   Task: "Research MCP tool registration and lifecycle management"
   Task: "Research error handling patterns for external API integration"
   Task: "Research TypeScript MCP server implementation patterns"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - StoryContext: aggregated data from Jira and Confluence
   - JiraIssue: individual work items with metadata
   - ConfluencePage: documentation content
   - ToolCall: MCP protocol request structure
   - APIResponse: structured response format

2. **Generate API contracts** from functional requirements:
   - MCP tool registration contract
   - Story context retrieval contract
   - Error response contract
   - Output OpenAPI schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - MCP protocol compliance tests
   - Tool registration tests
   - Error handling tests
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Tool call processing scenario
   - Error handling scenario
   - Concurrent request scenario
   - Quickstart test = MCP server startup and tool call

5. **Update agent file incrementally**:
   - Run `/scripts/bash/update-agent-context.sh cursor` for Claude Code
   - Add MCP protocol, TypeScript, Node.js context
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs (contracts, data model, quickstart)
- Each contract → contract test task [P]
- Each entity → model creation task [P] 
- Each user story → integration test task
- Implementation tasks to make tests pass

**Ordering Strategy**:
- TDD order: Tests before implementation 
- Dependency order: Models before services before tools before server
- Mark [P] for parallel execution (independent files)

**Estimated Output**: 25-30 numbered, ordered tasks in tasks.md

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | No violations detected | Constitution check passed |

## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [ ] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented

---
*Based on Constitution v2.1.1 - See `/memory/constitution.md`*