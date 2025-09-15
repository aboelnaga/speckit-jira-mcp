# Tasks: Basic MCP Server for Jira and Confluence Data Orchestration

**Input**: Design documents from `/specs/001-description-create-basic/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` or `android/src/`
- Paths shown below assume single project - adjust based on plan.md structure

## Phase 3.1: Setup
- [ ] T001 Create project structure per implementation plan
- [ ] T002 Initialize TypeScript project with @modelcontextprotocol/sdk dependencies
- [ ] T003 [P] Configure ESLint, Prettier, and Jest for TypeScript
- [ ] T004 [P] Create .env.example and environment configuration
- [ ] T005 [P] Set up TypeScript configuration with strict mode

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T006 [P] Contract test MCP tools API in tests/contract/mcp-tools.test.ts
- [ ] T007 [P] Contract test get_story_context tool in tests/contract/get-story-context.test.ts
- [ ] T008 [P] Contract test search_issues tool in tests/contract/search-issues.test.ts
- [ ] T009 [P] Integration test MCP server startup in tests/integration/mcp-server.test.ts
- [ ] T010 [P] Integration test Jira service connection in tests/integration/jira-service.test.ts
- [ ] T011 [P] Integration test Confluence service connection in tests/integration/confluence-service.test.ts
- [ ] T012 [P] Integration test tool registration in tests/integration/tool-registration.test.ts
- [ ] T013 [P] Integration test error handling in tests/integration/error-handling.test.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T014 [P] StoryContext model in src/models/StoryContext.ts
- [ ] T015 [P] JiraIssue model in src/models/JiraIssue.ts
- [ ] T016 [P] ConfluencePage model in src/models/ConfluencePage.ts
- [ ] T017 [P] Relationship model in src/models/Relationship.ts
- [ ] T018 [P] ContextMetadata model in src/models/ContextMetadata.ts
- [ ] T019 [P] ToolCall and ToolResponse models in src/models/ToolCall.ts
- [ ] T020 [P] Configuration models in src/models/Config.ts
- [ ] T021 [P] JiraService implementation in src/services/JiraService.ts
- [ ] T022 [P] ConfluenceService implementation in src/services/ConfluenceService.ts
- [ ] T023 [P] MCPToolRegistry implementation in src/services/MCPToolRegistry.ts
- [ ] T024 [P] GetStoryContextTool implementation in src/tools/GetStoryContextTool.ts
- [ ] T025 [P] SearchIssuesTool implementation in src/tools/SearchIssuesTool.ts
- [ ] T026 MCPServer implementation in src/server/MCPServer.ts
- [ ] T027 CLI implementation in src/cli/index.ts

## Phase 3.4: Integration
- [ ] T028 Connect JiraService to Jira API with authentication
- [ ] T029 Connect ConfluenceService to Confluence API with authentication
- [ ] T030 Implement MCP protocol stdio transport
- [ ] T031 Add structured logging with Winston
- [ ] T032 Implement error handling and retry logic
- [ ] T033 Add rate limiting and connection pooling
- [ ] T034 Implement tool registration and lifecycle management

## Phase 3.5: Polish
- [ ] T035 [P] Unit tests for models in tests/unit/models/
- [ ] T036 [P] Unit tests for services in tests/unit/services/
- [ ] T037 [P] Unit tests for tools in tests/unit/tools/
- [ ] T038 Performance tests (<500ms response time)
- [ ] T039 [P] Update README.md with quickstart instructions
- [ ] T040 [P] Generate API documentation from contracts
- [ ] T041 Remove code duplication and refactor
- [ ] T042 Run manual testing scenarios from quickstart.md

## Dependencies
- Tests (T006-T013) before implementation (T014-T027)
- T014-T020 (models) before T021-T025 (services and tools)
- T021-T025 (services and tools) before T026-T027 (server and CLI)
- T026-T027 (server and CLI) before T028-T034 (integration)
- Integration before polish (T035-T042)

## Parallel Example
```
# Launch T006-T013 together (Contract and Integration Tests):
Task: "Contract test MCP tools API in tests/contract/mcp-tools.test.ts"
Task: "Contract test get_story_context tool in tests/contract/get-story-context.test.ts"
Task: "Contract test search_issues tool in tests/contract/search-issues.test.ts"
Task: "Integration test MCP server startup in tests/integration/mcp-server.test.ts"
Task: "Integration test Jira service connection in tests/integration/jira-service.test.ts"
Task: "Integration test Confluence service connection in tests/integration/confluence-service.test.ts"
Task: "Integration test tool registration in tests/integration/tool-registration.test.ts"
Task: "Integration test error handling in tests/integration/error-handling.test.ts"

# Launch T014-T020 together (Model Creation):
Task: "StoryContext model in src/models/StoryContext.ts"
Task: "JiraIssue model in src/models/JiraIssue.ts"
Task: "ConfluencePage model in src/models/ConfluencePage.ts"
Task: "Relationship model in src/models/Relationship.ts"
Task: "ContextMetadata model in src/models/ContextMetadata.ts"
Task: "ToolCall and ToolResponse models in src/models/ToolCall.ts"
Task: "Configuration models in src/models/Config.ts"

# Launch T021-T025 together (Services and Tools):
Task: "JiraService implementation in src/services/JiraService.ts"
Task: "ConfluenceService implementation in src/services/ConfluenceService.ts"
Task: "MCPToolRegistry implementation in src/services/MCPToolRegistry.ts"
Task: "GetStoryContextTool implementation in src/tools/GetStoryContextTool.ts"
Task: "SearchIssuesTool implementation in src/tools/SearchIssuesTool.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts
- Follow TDD: RED → GREEN → REFACTOR cycle
- Use TypeScript strict mode throughout
- Follow MCP protocol standards for tool registration

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - mcp-tools.json → contract test task [P]
   - get_story_context endpoint → implementation task
   - search_issues endpoint → implementation task
   
2. **From Data Model**:
   - StoryContext → model creation task [P]
   - JiraIssue → model creation task [P]
   - ConfluencePage → model creation task [P]
   - Relationship → model creation task [P]
   - ContextMetadata → model creation task [P]
   - ToolCall/ToolResponse → model creation task [P]
   - Configuration models → model creation task [P]
   
3. **From User Stories**:
   - Tool call processing → integration test [P]
   - Error handling → integration test [P]
   - MCP server startup → integration test [P]
   - Quickstart scenarios → validation tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Tools → Server → Integration → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests
- [x] All entities have model tasks
- [x] All tests come before implementation
- [x] Parallel tasks truly independent
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
