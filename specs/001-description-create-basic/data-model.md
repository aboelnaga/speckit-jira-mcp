# Data Model: MCP Server for Jira and Confluence

**Date**: 2024-12-19  
**Feature**: Basic MCP Server for Jira and Confluence Data Orchestration

## Core Entities

### StoryContext
Aggregated data from Jira issues and related Confluence content providing comprehensive story context.

**Fields**:
- `jiraIssues: JiraIssue[]` - Array of related Jira issues
- `confluencePages: ConfluencePage[]` - Array of related Confluence pages
- `relationships: Relationship[]` - Links between issues and pages
- `metadata: ContextMetadata` - Context-specific metadata
- `retrievedAt: Date` - Timestamp when context was retrieved
- `source: string` - Source system identifier

**Validation Rules**:
- Must contain at least one Jira issue or Confluence page
- RetrievedAt must be valid date
- Source must be non-empty string

**State Transitions**: N/A (immutable data structure)

### JiraIssue
Individual work items from Jira with essential metadata.

**Fields**:
- `id: string` - Jira issue ID
- `key: string` - Jira issue key (e.g., "PROJ-123")
- `title: string` - Issue title
- `description: string` - Issue description (may be truncated)
- `status: string` - Current status
- `assignee: string | null` - Assigned user
- `priority: string` - Priority level
- `labels: string[]` - Array of labels
- `created: Date` - Creation timestamp
- `updated: Date` - Last update timestamp
- `url: string` - Jira issue URL
- `project: string` - Project key

**Validation Rules**:
- ID and key must be non-empty strings
- Title must be non-empty string
- Created and updated must be valid dates
- URL must be valid URL format
- Labels must be array of strings

**State Transitions**: N/A (read-only from API)

### ConfluencePage
Documentation content from Confluence related to Jira issues.

**Fields**:
- `id: string` - Confluence page ID
- `title: string` - Page title
- `content: string` - Page content (excerpt or full content)
- `excerpt: string` - Short content excerpt
- `author: string` - Page author
- `lastModified: Date` - Last modification timestamp
- `url: string` - Confluence page URL
- `space: string` - Confluence space key
- `version: number` - Page version number

**Validation Rules**:
- ID and title must be non-empty strings
- Content or excerpt must be non-empty
- LastModified must be valid date
- URL must be valid URL format
- Version must be positive integer

**State Transitions**: N/A (read-only from API)

### Relationship
Links between Jira issues and Confluence pages.

**Fields**:
- `type: RelationshipType` - Type of relationship
- `sourceId: string` - Source entity ID
- `targetId: string` - Target entity ID
- `sourceType: 'jira' | 'confluence'` - Source entity type
- `targetType: 'jira' | 'confluence'` - Target entity type
- `confidence: number` - Relationship confidence score (0-1)

**Validation Rules**:
- Type must be valid RelationshipType enum value
- SourceId and targetId must be non-empty strings
- SourceType and targetType must be valid values
- Confidence must be between 0 and 1

**State Transitions**: N/A (computed relationships)

### ContextMetadata
Metadata about the story context retrieval process.

**Fields**:
- `totalIssues: number` - Total number of Jira issues found
- `totalPages: number` - Total number of Confluence pages found
- `searchQuery: string` - Original search query
- `searchDuration: number` - Search duration in milliseconds
- `apiCalls: number` - Number of API calls made
- `errors: string[]` - Array of non-fatal errors encountered
- `warnings: string[]` - Array of warnings

**Validation Rules**:
- TotalIssues and totalPages must be non-negative integers
- SearchQuery must be non-empty string
- SearchDuration must be non-negative number
- ApiCalls must be non-negative integer
- Errors and warnings must be arrays of strings

**State Transitions**: N/A (computed metadata)

## Enums

### RelationshipType
Types of relationships between Jira issues and Confluence pages.

```typescript
enum RelationshipType {
  DOCUMENTED_BY = 'documented_by',        // Issue is documented by page
  REFERENCES = 'references',              // Page references issue
  RELATED_TO = 'related_to',             // General relationship
  BLOCKED_BY = 'blocked_by',             // Issue blocked by page content
  IMPLEMENTS = 'implements'               // Page implements issue requirements
}
```

## Tool Call Structures

### ToolCall
MCP protocol request structure for tool calls.

**Fields**:
- `id: string` - Unique request identifier
- `method: string` - Tool method name
- `params: Record<string, any>` - Tool parameters
- `timestamp: Date` - Request timestamp

**Validation Rules**:
- ID must be non-empty string
- Method must be valid tool method
- Params must be object
- Timestamp must be valid date

### ToolResponse
MCP protocol response structure for tool calls.

**Fields**:
- `id: string` - Request identifier (matches ToolCall.id)
- `result?: any` - Success result data
- `error?: ToolError` - Error information
- `timestamp: Date` - Response timestamp

**Validation Rules**:
- ID must match request ID
- Either result or error must be present, not both
- Timestamp must be valid date

### ToolError
Error information for failed tool calls.

**Fields**:
- `code: string` - Error code
- `message: string` - Human-readable error message
- `details?: Record<string, any>` - Additional error details
- `retryable: boolean` - Whether the error is retryable

**Validation Rules**:
- Code must be non-empty string
- Message must be non-empty string
- Retryable must be boolean

## Configuration Structures

### ServerConfig
MCP server configuration.

**Fields**:
- `jira: JiraConfig` - Jira API configuration
- `confluence: ConfluenceConfig` - Confluence API configuration
- `server: ServerSettings` - Server-specific settings
- `logging: LoggingConfig` - Logging configuration

### JiraConfig
Jira API configuration.

**Fields**:
- `baseUrl: string` - Jira base URL
- `apiToken: string` - Jira API token
- `username: string` - Jira username
- `timeout: number` - Request timeout in milliseconds
- `rateLimit: number` - Requests per minute limit

### ConfluenceConfig
Confluence API configuration.

**Fields**:
- `baseUrl: string` - Confluence base URL
- `apiToken: string` - Confluence API token
- `username: string` - Confluence username
- `timeout: number` - Request timeout in milliseconds
- `rateLimit: number` - Requests per minute limit

### ServerSettings
Server-specific settings.

**Fields**:
- `port: number` - Server port (for non-stdio transport)
- `maxConcurrentRequests: number` - Maximum concurrent requests
- `requestTimeout: number` - Global request timeout
- `enableCaching: boolean` - Enable response caching
- `cacheTtl: number` - Cache time-to-live in seconds

### LoggingConfig
Logging configuration.

**Fields**:
- `level: LogLevel` - Logging level
- `format: LogFormat` - Log format
- `output: LogOutput` - Log output destination
- `enableStructuredLogging: boolean` - Enable structured logging

## Validation Rules Summary

1. **Required Fields**: All entities have required fields that must be non-empty
2. **Type Validation**: All fields must match their declared types
3. **Format Validation**: URLs, dates, and other formatted fields must be valid
4. **Range Validation**: Numeric fields must be within valid ranges
5. **Array Validation**: Array fields must contain valid items
6. **Enum Validation**: Enum fields must contain valid enum values
7. **Cross-Reference Validation**: Related entities must have valid references
