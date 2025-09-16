# Tasks: Create Simple Jira Client

**Input**: Design documents from `/specs/003-create-simple-jira/`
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
- [ ] T002 Initialize TypeScript project with axios dependencies
- [ ] T003 [P] Configure linting and formatting tools

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T004 [P] Contract test GET /issue/{issueKey} in tests/contract/test_get_issue.test.ts
- [ ] T005 [P] Contract test GET /search in tests/contract/test_search_issues.test.ts
- [ ] T006 [P] Integration test get issue by key in tests/integration/test_get_issue.test.ts
- [ ] T007 [P] Integration test search issues with JQL in tests/integration/test_search_issues.test.ts
- [ ] T008 [P] Integration test error handling scenarios in tests/integration/test_error_handling.test.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T009 [P] JiraIssue model in src/types/JiraIssue.ts
- [ ] T010 [P] JiraStatus model in src/types/JiraStatus.ts
- [ ] T011 [P] JiraUser model in src/types/JiraUser.ts
- [ ] T012 [P] JiraPriority model in src/types/JiraPriority.ts
- [ ] T013 [P] JiraComponent model in src/types/JiraComponent.ts
- [ ] T014 [P] JiraVersion model in src/types/JiraVersion.ts
- [ ] T015 [P] JiraIssueType model in src/types/JiraIssueType.ts
- [ ] T016 [P] JiraProject model in src/types/JiraProject.ts
- [ ] T017 [P] JiraSearchResult model in src/types/JiraSearchResult.ts
- [ ] T018 [P] JiraSearchOptions model in src/types/JiraSearchOptions.ts
- [ ] T019 [P] JiraCredentials model in src/types/JiraConfig.ts
- [ ] T020 [P] JiraClientConfig model in src/types/JiraConfig.ts
- [ ] T021 [P] JiraError base class in src/errors/JiraErrors.ts
- [ ] T022 [P] AuthenticationError class in src/errors/JiraErrors.ts
- [ ] T023 [P] NotFoundError class in src/errors/JiraErrors.ts
- [ ] T024 [P] ValidationError class in src/errors/JiraErrors.ts
- [ ] T025 [P] RateLimitError class in src/errors/JiraErrors.ts
- [ ] T026 [P] NetworkError class in src/errors/JiraErrors.ts
- [ ] T027 [P] JiraAPIError class in src/errors/JiraErrors.ts
- [ ] T028 [P] Retry utility in src/utils/retry.ts
- [ ] T029 JiraClient class in src/JiraClient.ts
- [ ] T030 getIssue method in src/JiraClient.ts
- [ ] T031 searchIssues method in src/JiraClient.ts
- [ ] T032 Input validation in src/JiraClient.ts
- [ ] T033 Error handling and logging in src/JiraClient.ts

## Phase 3.4: Integration
- [ ] T034 Connect JiraClient to real Jira API
- [ ] T035 Request/response logging
- [ ] T036 Environment variable configuration
- [ ] T037 CLI interface in src/cli/index.ts

## Phase 3.5: Polish
- [ ] T038 [P] Unit tests for validation in tests/unit/test_validation.test.ts
- [ ] T039 [P] Unit tests for retry logic in tests/unit/test_retry.test.ts
- [ ] T040 [P] Unit tests for error handling in tests/unit/test_errors.test.ts
- [ ] T041 Performance tests (<2s response time)
- [ ] T042 [P] Update docs/api.md
- [ ] T043 Remove duplication
- [ ] T044 Run manual-testing.md

## Dependencies
- Tests (T004-T008) before implementation (T009-T033)
- T009-T027 blocks T029-T033 (models before client)
- T028 blocks T029 (retry utility before client)
- T029 blocks T030-T033 (client class before methods)
- T030-T033 blocks T034-T037 (methods before integration)
- Implementation before polish (T038-T044)

## Parallel Example
```
# Launch T004-T008 together:
Task: "Contract test GET /issue/{issueKey} in tests/contract/test_get_issue.test.ts"
Task: "Contract test GET /search in tests/contract/test_search_issues.test.ts"
Task: "Integration test get issue by key in tests/integration/test_get_issue.test.ts"
Task: "Integration test search issues with JQL in tests/integration/test_search_issues.test.ts"
Task: "Integration test error handling scenarios in tests/integration/test_error_handling.test.ts"

# Launch T009-T027 together (all model files):
Task: "JiraIssue model in src/types/JiraIssue.ts"
Task: "JiraStatus model in src/types/JiraStatus.ts"
Task: "JiraUser model in src/types/JiraUser.ts"
Task: "JiraPriority model in src/types/JiraPriority.ts"
Task: "JiraComponent model in src/types/JiraComponent.ts"
Task: "JiraVersion model in src/types/JiraVersion.ts"
Task: "JiraIssueType model in src/types/JiraIssueType.ts"
Task: "JiraProject model in src/types/JiraProject.ts"
Task: "JiraSearchResult model in src/types/JiraSearchResult.ts"
Task: "JiraSearchOptions model in src/types/JiraSearchOptions.ts"
Task: "JiraCredentials model in src/types/JiraConfig.ts"
Task: "JiraClientConfig model in src/types/JiraConfig.ts"
Task: "JiraError base class in src/errors/JiraErrors.ts"
Task: "AuthenticationError class in src/errors/JiraErrors.ts"
Task: "NotFoundError class in src/errors/JiraErrors.ts"
Task: "ValidationError class in src/errors/JiraErrors.ts"
Task: "RateLimitError class in src/errors/JiraErrors.ts"
Task: "NetworkError class in src/errors/JiraErrors.ts"
Task: "JiraAPIError class in src/errors/JiraErrors.ts"
Task: "Retry utility in src/utils/retry.ts"

# Launch T038-T040 together (unit tests):
Task: "Unit tests for validation in tests/unit/test_validation.test.ts"
Task: "Unit tests for retry logic in tests/unit/test_retry.test.ts"
Task: "Unit tests for error handling in tests/unit/test_errors.test.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Each contract file → contract test task [P]
   - Each endpoint → implementation task
   
2. **From Data Model**:
   - Each entity → model creation task [P]
   - Relationships → service layer tasks
   
3. **From User Stories**:
   - Each story → integration test [P]
   - Quickstart scenarios → validation tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Endpoints → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests
- [x] All entities have model tasks
- [x] All tests come before implementation
- [x] Parallel tasks truly independent
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task

## Implementation Details

### Tech Stack
- **Language**: TypeScript 5.0+
- **HTTP Client**: axios
- **Testing**: Jest with ts-jest
- **Platform**: Node.js 18+
- **Dependencies**: @types/node, dotenv

### Project Structure
```
src/
├── JiraClient.ts          # Main client class
├── types/
│   ├── JiraIssue.ts       # Issue type definitions
│   ├── JiraStatus.ts      # Status type definitions
│   ├── JiraUser.ts        # User type definitions
│   ├── JiraPriority.ts    # Priority type definitions
│   ├── JiraComponent.ts   # Component type definitions
│   ├── JiraVersion.ts     # Version type definitions
│   ├── JiraIssueType.ts   # Issue type definitions
│   ├── JiraProject.ts     # Project type definitions
│   ├── JiraSearchResult.ts # Search result type definitions
│   ├── JiraSearchOptions.ts # Search options type definitions
│   └── JiraConfig.ts      # Configuration type definitions
├── errors/
│   └── JiraErrors.ts      # Custom error classes
├── utils/
│   └── retry.ts           # Retry logic utilities
└── cli/
    └── index.ts           # CLI interface

tests/
├── contract/
│   ├── test_get_issue.test.ts
│   └── test_search_issues.test.ts
├── integration/
│   ├── test_get_issue.test.ts
│   ├── test_search_issues.test.ts
│   └── test_error_handling.test.ts
└── unit/
    ├── test_validation.test.ts
    ├── test_retry.test.ts
    └── test_errors.test.ts
```

### Key Features
- Direct Jira REST API integration
- Basic authentication with API tokens
- Individual story retrieval by key
- JQL-based story search
- Comprehensive error handling
- Retry logic with exponential backoff
- TypeScript type safety
- Environment-based configuration
- CLI interface for testing

### API Endpoints
- `GET /issue/{issueKey}` - Retrieve single issue
- `GET /search` - Search issues with JQL

### Error Types
- AuthenticationError (401)
- NotFoundError (404)
- ValidationError (400)
- RateLimitError (429)
- NetworkError (timeout, connection)
- JiraAPIError (generic API errors)

### Configuration
- JIRA_BASE_URL: Jira instance URL
- JIRA_USERNAME: Username or email
- JIRA_API_TOKEN: API token
- JIRA_TIMEOUT: Request timeout (default: 10000ms)
- JIRA_MAX_RETRIES: Max retries (default: 3)
