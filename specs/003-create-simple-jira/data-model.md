# Data Model: Simple Jira Client

**Feature**: 003-create-simple-jira  
**Date**: 2024-09-15  
**Purpose**: Define data structures and validation rules for Jira client

## Core Entities

### JiraIssue
Represents a single Jira issue/story with essential attributes.

```typescript
interface JiraIssue {
  key: string;                    // Issue key (e.g., "PROJ-123")
  summary: string;                // Issue title/summary
  description?: string;           // Issue description (optional)
  status: JiraStatus;            // Current status
  assignee?: JiraUser;           // Assigned user (optional)
  reporter: JiraUser;            // User who created the issue
  priority?: JiraPriority;       // Issue priority (optional)
  labels: string[];              // Issue labels
  components: JiraComponent[];   // Project components
  fixVersions: JiraVersion[];    // Fix versions
  created: Date;                 // Creation timestamp
  updated: Date;                 // Last update timestamp
  issueType: JiraIssueType;      // Type of issue (Story, Bug, etc.)
  project: JiraProject;          // Project information
}
```

**Validation Rules**:
- `key` is required and must match pattern `^[A-Z]+-\d+$`
- `summary` is required and cannot be empty
- `created` and `updated` must be valid Date objects
- `labels` and `components` are arrays (can be empty)
- `assignee` can be null for unassigned issues

### JiraStatus
Represents the current status of an issue.

```typescript
interface JiraStatus {
  id: string;                    // Status ID
  name: string;                  // Status name (e.g., "To Do", "In Progress")
  description?: string;          // Status description
  category: JiraStatusCategory;  // Status category
}
```

### JiraStatusCategory
Categorizes statuses into workflow stages.

```typescript
interface JiraStatusCategory {
  id: number;                    // Category ID
  key: string;                   // Category key
  colorName: string;             // Color name for UI
  name: string;                  // Category name
}
```

### JiraUser
Represents a Jira user (assignee, reporter, etc.).

```typescript
interface JiraUser {
  accountId: string;             // User account ID
  displayName: string;           // User display name
  emailAddress?: string;         // User email (if available)
  avatarUrls: JiraAvatarUrls;    // User avatar URLs
  active: boolean;               // Whether user is active
}
```

### JiraAvatarUrls
Contains different sizes of user avatar images.

```typescript
interface JiraAvatarUrls {
  '16x16': string;               // 16x16 avatar URL
  '24x24': string;               // 24x24 avatar URL
  '32x32': string;               // 32x32 avatar URL
  '48x48': string;               // 48x48 avatar URL
}
```

### JiraPriority
Represents issue priority.

```typescript
interface JiraPriority {
  id: string;                    // Priority ID
  name: string;                  // Priority name (e.g., "High", "Medium")
  iconUrl?: string;              // Priority icon URL
}
```

### JiraComponent
Represents a project component.

```typescript
interface JiraComponent {
  id: string;                    // Component ID
  name: string;                  // Component name
  description?: string;          // Component description
}
```

### JiraVersion
Represents a project version.

```typescript
interface JiraVersion {
  id: string;                    // Version ID
  name: string;                  // Version name
  description?: string;          // Version description
  released: boolean;             // Whether version is released
  releaseDate?: Date;            // Release date (if released)
}
```

### JiraIssueType
Represents the type of issue.

```typescript
interface JiraIssueType {
  id: string;                    // Issue type ID
  name: string;                  // Issue type name (e.g., "Story", "Bug")
  description?: string;          // Issue type description
  iconUrl?: string;              // Issue type icon URL
  subtask: boolean;              // Whether this is a subtask type
}
```

### JiraProject
Represents the project containing the issue.

```typescript
interface JiraProject {
  id: string;                    // Project ID
  key: string;                   // Project key (e.g., "PROJ")
  name: string;                  // Project name
  projectTypeKey: string;        // Project type key
  avatarUrls: JiraAvatarUrls;    // Project avatar URLs
}
```

## Search and Response Entities

### JiraSearchResult
Represents the response from a JQL search.

```typescript
interface JiraSearchResult {
  issues: JiraIssue[];           // Array of matching issues
  total: number;                 // Total number of matching issues
  startAt: number;               // Starting index of results
  maxResults: number;            // Maximum results per page
  expand?: string;               // Expand parameters used
}
```

### JiraSearchOptions
Options for JQL search queries.

```typescript
interface JiraSearchOptions {
  jql: string;                   // JQL query string
  startAt?: number;              // Starting index (default: 0)
  maxResults?: number;           // Maximum results (default: 50, max: 100)
  fields?: string[];             // Fields to include (default: all)
  expand?: string[];             // Fields to expand (default: none)
}
```

## Configuration Entities

### JiraCredentials
Contains authentication information for Jira.

```typescript
interface JiraCredentials {
  baseUrl: string;               // Jira instance URL
  username: string;              // Username or email
  apiToken: string;              // API token
  timeout?: number;              // Request timeout in ms (default: 10000)
  maxRetries?: number;           // Maximum retry attempts (default: 3)
}
```

**Validation Rules**:
- `baseUrl` must be a valid URL starting with https://
- `username` cannot be empty
- `apiToken` cannot be empty
- `timeout` must be positive number
- `maxRetries` must be non-negative integer

### JiraClientConfig
Configuration for the JiraClient instance.

```typescript
interface JiraClientConfig {
  credentials: JiraCredentials;  // Authentication credentials
  defaultFields?: string[];      // Default fields to include
  defaultMaxResults?: number;    // Default max results for searches
  retryDelay?: number;           // Base delay for retries in ms
  maxRetryDelay?: number;        // Maximum delay for retries in ms
}
```

## Error Entities

### JiraError
Base error class for Jira client errors.

```typescript
abstract class JiraError extends Error {
  abstract readonly code: string;
  abstract readonly statusCode?: number;
  readonly request?: JiraRequest;
  readonly response?: JiraResponse;
}
```

### JiraRequest
Represents a failed API request.

```typescript
interface JiraRequest {
  method: string;                // HTTP method
  url: string;                   // Request URL
  headers: Record<string, string>; // Request headers
  data?: any;                    // Request body
}
```

### JiraResponse
Represents a failed API response.

```typescript
interface JiraResponse {
  status: number;                // HTTP status code
  statusText: string;            // HTTP status text
  headers: Record<string, string>; // Response headers
  data?: any;                    // Response body
}
```

### Specific Error Types

```typescript
class AuthenticationError extends JiraError {
  readonly code = 'AUTHENTICATION_ERROR';
  readonly statusCode = 401;
}

class NotFoundError extends JiraError {
  readonly code = 'NOT_FOUND';
  readonly statusCode = 404;
}

class ValidationError extends JiraError {
  readonly code = 'VALIDATION_ERROR';
  readonly statusCode = 400;
}

class RateLimitError extends JiraError {
  readonly code = 'RATE_LIMIT';
  readonly statusCode = 429;
}

class NetworkError extends JiraError {
  readonly code = 'NETWORK_ERROR';
}

class JiraAPIError extends JiraError {
  readonly code = 'JIRA_API_ERROR';
}
```

## Validation Rules

### JiraIssue Validation
- `key` must match pattern `^[A-Z]+-\d+$`
- `summary` must be non-empty string
- `created` and `updated` must be valid Date objects
- `labels` must be array of strings
- `components` must be array of JiraComponent objects

### JiraCredentials Validation
- `baseUrl` must be valid HTTPS URL
- `username` must be non-empty string
- `apiToken` must be non-empty string
- `timeout` must be positive number (if provided)
- `maxRetries` must be non-negative integer (if provided)

### JiraSearchOptions Validation
- `jql` must be non-empty string
- `startAt` must be non-negative integer (if provided)
- `maxResults` must be between 1 and 100 (if provided)
- `fields` must be array of strings (if provided)

## State Transitions

### JiraIssue Status Flow
```
Created → To Do → In Progress → Done
    ↓        ↓         ↓
  Closed   Closed   Closed
```

### Error Handling Flow
```
API Call → Success
    ↓
  Error → Retry (if applicable) → Success
    ↓
  Max Retries → Throw Error
```

## Data Relationships

### JiraIssue Relationships
- `JiraIssue` belongs to one `JiraProject`
- `JiraIssue` has one `JiraIssueType`
- `JiraIssue` has one `JiraStatus`
- `JiraIssue` has one `JiraPriority` (optional)
- `JiraIssue` has one `JiraUser` as reporter
- `JiraIssue` has one `JiraUser` as assignee (optional)
- `JiraIssue` has many `JiraComponent`
- `JiraIssue` has many `JiraVersion`

### Search Relationships
- `JiraSearchResult` contains many `JiraIssue`
- `JiraSearchResult` uses `JiraSearchOptions` for query parameters

## Serialization

### JSON Serialization
All entities support JSON serialization/deserialization:
- `toJSON()`: Convert to plain object
- `fromJSON(data)`: Create from plain object
- Date objects are serialized as ISO strings
- Arrays are preserved as arrays

### Type Safety
- All interfaces are strongly typed
- Optional properties are marked with `?`
- Union types are used where appropriate
- Generic types for reusable components

## Performance Considerations

### Field Selection
- Use `fields` parameter to limit response size
- Default to essential fields only
- Allow expansion of specific fields when needed

### Pagination
- Support `startAt` and `maxResults` for large result sets
- Default `maxResults` to 50
- Maximum `maxResults` of 100

### Caching
- No internal caching for POC
- Stateless design allows for external caching
- Each method call is independent
