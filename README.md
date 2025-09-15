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
