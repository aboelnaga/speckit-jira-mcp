# Spec-Kit MCP Orchestrator

A Model Context Protocol (MCP) server that orchestrates Jira and Confluence data to provide rich, actionable context for spec-driven development in Cursor's spec-kit workflow.

## Overview

The Spec-Kit MCP Orchestrator bridges the gap between Atlassian tools (Jira/Confluence) and Cursor's spec-kit development workflow by:

- **Context Building**: Automatically assembling comprehensive context from Jira stories, epics, and Confluence documentation
- **Relationship Discovery**: Intelligently discovering connections between work items and technical documentation
- **Spec-Kit Integration**: Formatting outputs for optimal consumption by Cursor's spec-kit tools
- **MCP-First Architecture**: Exposing all functionality through the Model Context Protocol interface

## Core Principles

- **MCP-First**: All features exposed through MCP interface, no direct API integrations
- **Composition over Implementation**: Leverage existing MCP servers rather than reimplementing APIs
- **Context-Driven Development**: Provide rich, actionable context for spec-driven development
- **Smart Relationship Discovery**: Automatically find connections between work items and docs
- **Spec-Kit Compatibility**: Optimized for Cursor's spec-kit workflow

## Features

- 🔗 **Jira Integration**: Fetch stories, epics, and related work items
- 📚 **Confluence Integration**: Access technical documentation and specifications
- 🧠 **Smart Context Assembly**: Automatically build comprehensive development context
- 🔍 **Relationship Discovery**: Find connections using components, labels, and keywords
- 📋 **Spec-Kit Formatting**: Multiple output formats (spec-kit, markdown, structured data)
- ⚡ **Performance Optimized**: Parallel API calls and intelligent caching
- 🛡️ **Security Compliant**: OAuth flows through existing MCP servers

## Installation

```bash
# Install via npm (when published)
npm install -g speckit-mcp-orchestrator

# Or install from source
git clone https://github.com/your-username/speckit-jira-mcp
cd speckit-jira-mcp
npm install
npm run build
```

## Configuration

Create a `.env` file with your Atlassian credentials:

```env
ATLASSIAN_URL=https://your-domain.atlassian.net
ATLASSIAN_EMAIL=your-email@example.com
ATLASSIAN_API_TOKEN=your-api-token
CONFLUENCE_SPACE_KEYS=SPACE1,SPACE2
JIRA_PROJECT_KEYS=PROJ1,PROJ2
```

## Usage

### As MCP Server

```bash
# Start the MCP server
speckit-mcp-orchestrator

# Or with custom configuration
speckit-mcp-orchestrator --config ./config.json
```

### Available Tools

- `get_story_context` - Get comprehensive context for a Jira story
- `get_epic_context` - Get context for an epic and all its stories
- `search_documentation` - Find relevant Confluence documentation
- `discover_relationships` - Automatically discover story-document relationships
- `format_spec_kit` - Format context for spec-kit consumption

## Development

### Prerequisites

- Node.js 18+
- TypeScript 5+
- Access to Jira and Confluence instances

### Setup

```bash
# Clone the repository
git clone https://github.com/your-username/speckit-jira-mcp
cd speckit-jira-mcp

# Install dependencies
npm install

# Run tests
npm test

# Build the project
npm run build

# Start development server
npm run dev
```

### Testing

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit
npm run test:integration
npm run test:e2e

# Run with coverage
npm run test:coverage
```

## Architecture

The orchestrator follows a layered architecture:

1. **MCP Interface Layer**: Exposes tools through Model Context Protocol
2. **Orchestration Layer**: Coordinates between different MCP servers
3. **Context Building Layer**: Assembles and formats context data
4. **Integration Layer**: Interfaces with Atlassian Remote MCP servers

## Contributing

1. Read the [Constitution](.specify/memory/constitution.md) for project principles
2. Fork the repository
3. Create a feature branch
4. Write tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Support

- 📖 [Documentation](docs/)
- 🐛 [Issue Tracker](https://github.com/your-username/speckit-jira-mcp/issues)
- 💬 [Discussions](https://github.com/your-username/speckit-jira-mcp/discussions)

## Roadmap

- [ ] Enhanced relationship discovery algorithms
- [ ] Support for additional Atlassian tools
- [ ] Advanced caching strategies
- [ ] Real-time context updates
- [ ] Custom output formatters


# All Specify and Plan Commands in Order

## Phase 1: Core Infrastructure Setup

### Command 1:
```bash
/specify "Create basic MCP server that can receive tool calls and return story context" --type core_infrastructure --context "Building an MCP server using @modelcontextprotocol/sdk that will orchestrate Jira and Confluence data. Need TypeScript setup with proper MCP protocol handling, stdio transport, and basic tool registration framework."
```

### Command 2:
```bash
/plan --tech-stack "Node.js, TypeScript, @modelcontextprotocol/sdk" --architecture "MCP server with stdio transport, tool registration system, environment-based configuration" --constraints "Must follow MCP protocol standards, use existing Atlassian MCP servers as data sources, support graceful error handling"
```

---

## Phase 2: Atlassian Integration Layer

### Command 3:
```bash
/specify "Implement Atlassian client wrapper that calls existing MCP servers for Jira and Confluence data" --type integration --context "Need to compose existing Atlassian Remote MCP server calls rather than direct API integration. Should handle both Jira issue retrieval and Confluence document search with fallback support. Use child process or HTTP calls to communicate with existing MCP servers."
```

### Command 4:
```bash
/plan --tech-stack "Node.js, TypeScript, child_process or HTTP client" --architecture "Client wrapper pattern, service layer for Jira/Confluence, fallback mechanism" --constraints "Must use existing MCP servers, no direct API calls, handle MCP server failures gracefully"
```

---

## Phase 3: Core Context Building Engine

### Command 5:
```bash
/specify "Build intelligent context builder that discovers relationships between Jira stories and Confluence documentation" --type core_feature --context "Core orchestration logic that takes a Jira story key, finds related technical documentation using components/labels/keywords, and assembles comprehensive development context. Should automatically discover relevant docs without manual mapping."
```

### Command 6:
```bash
/plan --tech-stack "TypeScript, natural language processing utilities, scoring algorithms" --architecture "ContextBuilder class, relationship discovery engine, document categorization system" --constraints "Must work with incomplete data, provide confidence scores, handle multiple Confluence spaces"
```

---

## Phase 4: MCP Tool Implementation

### Command 7:
```bash
/specify "Implement get_story_context MCP tool that retrieves Jira story details and finds related Confluence documentation automatically" --type mcp_tool --context "Primary tool that exposes the context building functionality through MCP protocol. Input: story key, optional parameters. Output: comprehensive story context with related docs, formatted for spec-kit consumption."
```

### Command 8:
```bash
/plan --tech-stack "MCP SDK, Zod for validation, TypeScript" --architecture "MCP tool handler, input validation layer, response formatting system" --constraints "Must follow MCP protocol exactly, handle all error cases, provide actionable error messages"
```

---

## Phase 5: Spec-Kit Output Formatting

### Command 9:
```bash
/specify "Create formatter that converts assembled context into spec-kit compatible output format" --type formatting --context "Need to format the combined Jira story + Confluence docs into structured output that Cursor's spec-kit can consume for development kickoff. Should include requirements, technical context, implementation guidance, and references."
```

### Command 10:
```bash
/plan --tech-stack "TypeScript, template engines or string formatting" --architecture "SpecKitFormatter class, template system, structured output generation" --constraints "Must be compatible with Cursor spec-kit format, include all required sections, maintain source traceability"
```

---

## Phase 6: Additional Tools

### Command 11:
```bash
/specify "Implement search_related_documentation tool for finding Confluence docs by query" --type mcp_tool --context "Secondary tool that allows direct documentation search when automatic discovery needs refinement. Should support filtering by spaces, content types, and labels."
```

### Command 12:
```bash
/plan --tech-stack "MCP SDK, Confluence search APIs via existing MCP" --architecture "Search tool handler, query optimization, result filtering and ranking" --constraints "Must respect Confluence permissions, handle large result sets, provide relevant filtering options"
```

---

## Phase 7: Epic-Level Support

### Command 13:
```bash
/specify "Implement get_epic_development_context tool for comprehensive epic planning" --type mcp_tool --context "Tool that provides context for entire epics including all stories and related documentation. Should help with epic-level planning and development coordination."
```

### Command 14:
```bash
/plan --tech-stack "MCP SDK, Jira epic APIs via existing MCP, aggregation utilities" --architecture "Epic tool handler, story aggregation system, epic-level context builder" --constraints "Must handle large epics efficiently, limit story count, provide epic-level insights"
```

---

## Phase 8: Testing and Integration

### Command 15:
```bash
/specify "Create comprehensive testing suite for MCP server functionality" --type testing --context "Need unit tests, integration tests, and end-to-end tests. Mock external MCP servers for isolated testing. Test real Atlassian integration scenarios."
```

### Command 16:
```bash
/plan --tech-stack "Jest, TypeScript, mock libraries, supertest" --architecture "Test suites for unit/integration/e2e, mock MCP servers, test fixtures" --constraints "Must test all error scenarios, mock external dependencies, validate MCP protocol compliance"
```

---

## Phase 9: Documentation and Deployment

### Command 17:
```bash
/specify "Create comprehensive documentation and deployment guides" --type documentation --context "Need setup instructions, configuration guide, usage examples, and troubleshooting documentation. Should help users integrate with their Atlassian instances."
```

### Command 18:
```bash
/plan --tech-stack "Markdown, documentation generators, deployment scripts" --architecture "Documentation structure, setup guides, troubleshooting workflows" --constraints "Must be beginner-friendly, include real examples, cover all deployment scenarios"
```

---

## Usage Pattern:

Run each pair in sequence:
1. Run the `/specify` command
2. Run the `/plan` command  
3. Execute all `/task` commands for that phase
4. Test and verify functionality
5. Move to next phase

## Start Here:
Copy Command 1, then Command 2, then start running `/task` commands until that phase is complete!