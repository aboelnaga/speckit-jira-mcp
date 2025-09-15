# Spec-Kit MCP Orchestrator Constitution

## Core Principles

### I. MCP-First Architecture
Every feature must be exposed through the Model Context Protocol interface; Direct API integrations are prohibited - all external data access goes through existing MCP servers; Clear tool definitions with typed inputs/outputs required for all functionality

### II. Composition over Implementation
Leverage existing battle-tested MCP servers (Atlassian Remote MCP, community MCPs) as data sources; Focus on orchestration, context building, and formatting logic; Never reimplement Jira/Confluence APIs - always compose existing solutions

### III. Context-Driven Development (NON-NEGOTIABLE)
Every output must provide rich, actionable context for spec-driven development; Context includes: story details + related work + technical documentation + formatted spec-kit output; TDD mandatory: Write tests for context building → User approval → Implementation

### IV. Smart Relationship Discovery
Automatically discover relationships between Jira stories, epics, and Confluence documentation; Use components, labels, keywords, and explicit links to find relevant technical docs; Minimize manual input - maximize intelligent context assembly

### V. Spec-Kit Compatibility
All outputs must be formatted for optimal consumption by Cursor's spec-kit workflow; Provide structured context that enables immediate development kickoff; Support multiple output formats: spec-kit, markdown, and raw structured data

## Integration Standards

### External Dependencies
- Atlassian Remote MCP as primary data source with local MCP fallback capability
- Model Context Protocol SDK for server implementation
- TypeScript for type safety across all integrations
- Environment-based configuration for flexible deployment

### Data Flow Requirements
- Parallel API calls where possible to minimize latency
- Graceful degradation when data sources are unavailable
- Configurable timeouts and retry policies for external calls
- Optional caching layer for frequently accessed documentation

### Output Quality Standards
- All context must include source traceability (Jira keys, Confluence page IDs)
- Outputs must be deterministic given the same inputs
- Large responses must be paginated or summarized intelligently
- Include confidence scores for automatically discovered relationships

## Development Workflow

### Tool Development Process
1. Define tool schema with clear input/output types
2. Write integration tests against mock MCP responses
3. Implement context building logic with error handling
4. Test against real Atlassian instances
5. Validate spec-kit compatibility in Cursor environment

### Testing Requirements
- Unit tests for all context building logic
- Integration tests against MCP server interfaces
- End-to-end tests with real Jira/Confluence data
- Performance tests for large epics and document sets
- Spec-kit workflow validation tests

### Configuration Management
- Environment variables for all external service connections
- Configurable limits for API calls and response sizes
- Feature flags for experimental functionality
- Space and project filtering capabilities

## Quality Gates

### Performance Standards
- Context retrieval must complete within 10 seconds for single stories
- Epic-level context limited to 50 stories maximum
- Documentation search capped at 20 relevant documents
- Concurrent request limits to prevent API rate limiting

### Error Handling Requirements
- Graceful fallback when primary MCP servers are unavailable
- Clear error messages with actionable resolution steps
- Partial success modes when some data sources fail
- Comprehensive logging for debugging integration issues

### Security Compliance
- All authentication flows through existing MCP server OAuth
- No direct storage of Atlassian credentials
- Respect existing Jira/Confluence permission boundaries
- Audit trail for all external API calls

## Governance

This constitution supersedes all other development practices for the Spec-Kit MCP Orchestrator project. All pull requests must demonstrate compliance with these principles. Complexity must be justified against the core goal of seamless spec-driven development. Use this constitution as the primary guidance for all architectural and implementation decisions.

Amendments require:
1. Documentation of the proposed change and rationale
2. Impact assessment on existing integrations
3. Migration plan for breaking changes
4. Unanimous approval from core contributors

**Version**: 1.0.0 | **Ratified**: 2025-01-15 | **Last Amended**: 2025-01-15