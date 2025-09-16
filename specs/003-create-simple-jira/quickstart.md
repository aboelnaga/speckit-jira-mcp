# Quickstart Guide: Simple Jira Client

**Feature**: 003-create-simple-jira  
**Date**: 2024-09-15  
**Purpose**: Get started with the Simple Jira Client in minutes

## Prerequisites

- Node.js 18+ installed
- TypeScript 5.0+ installed
- Valid Jira instance (Cloud or Server)
- Jira API token

## Installation

### 1. Install Dependencies

```bash
npm install axios @types/node
npm install -D typescript jest ts-jest @types/jest
```

### 2. Environment Setup

Create a `.env` file in your project root:

```bash
# Jira Configuration
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_USERNAME=your-email@example.com
JIRA_API_TOKEN=your-api-token
JIRA_TIMEOUT=10000
JIRA_MAX_RETRIES=3
```

### 3. Get Jira API Token

1. Go to [Atlassian Account Settings](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Click "Create API token"
3. Give it a name (e.g., "Jira Client")
4. Copy the generated token
5. Use your email as username

## Basic Usage

### 1. Create JiraClient Instance

```typescript
import { JiraClient } from './src/JiraClient';
import { JiraCredentials } from './src/types/JiraConfig';

const credentials: JiraCredentials = {
  baseUrl: process.env.JIRA_BASE_URL!,
  username: process.env.JIRA_USERNAME!,
  apiToken: process.env.JIRA_API_TOKEN!,
  timeout: 10000,
  maxRetries: 3
};

const jiraClient = new JiraClient(credentials);
```

### 2. Get a Single Issue

```typescript
try {
  const issue = await jiraClient.getIssue('PROJ-123');
  console.log(`Issue: ${issue.key} - ${issue.summary}`);
  console.log(`Status: ${issue.status.name}`);
  console.log(`Assignee: ${issue.assignee?.displayName || 'Unassigned'}`);
} catch (error) {
  console.error('Failed to get issue:', error.message);
}
```

### 3. Search Issues with JQL

```typescript
try {
  const searchResult = await jiraClient.searchIssues({
    jql: 'project = PROJ AND status = "To Do"',
    maxResults: 10
  });
  
  console.log(`Found ${searchResult.total} issues`);
  searchResult.issues.forEach(issue => {
    console.log(`- ${issue.key}: ${issue.summary}`);
  });
} catch (error) {
  console.error('Search failed:', error.message);
}
```

### 4. Advanced Search with Field Selection

```typescript
try {
  const searchResult = await jiraClient.searchIssues({
    jql: 'project = PROJ AND assignee = currentUser()',
    fields: ['key', 'summary', 'status', 'assignee', 'priority'],
    maxResults: 20
  });
  
  searchResult.issues.forEach(issue => {
    console.log(`${issue.key}: ${issue.summary} (${issue.status.name})`);
    if (issue.priority) {
      console.log(`  Priority: ${issue.priority.name}`);
    }
  });
} catch (error) {
  console.error('Advanced search failed:', error.message);
}
```

## Error Handling

### 1. Handle Different Error Types

```typescript
import { 
  AuthenticationError, 
  NotFoundError, 
  ValidationError, 
  RateLimitError,
  NetworkError 
} from './src/errors/JiraErrors';

try {
  const issue = await jiraClient.getIssue('PROJ-123');
} catch (error) {
  if (error instanceof AuthenticationError) {
    console.error('Authentication failed. Check your credentials.');
  } else if (error instanceof NotFoundError) {
    console.error('Issue not found. Check the issue key.');
  } else if (error instanceof ValidationError) {
    console.error('Invalid input:', error.message);
  } else if (error instanceof RateLimitError) {
    console.error('Rate limit exceeded. Please wait before retrying.');
  } else if (error instanceof NetworkError) {
    console.error('Network error. Check your connection.');
  } else {
    console.error('Unexpected error:', error.message);
  }
}
```

### 2. Retry Logic

The client automatically retries failed requests with exponential backoff:

```typescript
const credentials: JiraCredentials = {
  baseUrl: 'https://your-domain.atlassian.net',
  username: 'your-email@example.com',
  apiToken: 'your-api-token',
  maxRetries: 5,  // Retry up to 5 times
  timeout: 15000  // 15 second timeout
};
```

## Configuration Options

### 1. JiraCredentials Interface

```typescript
interface JiraCredentials {
  baseUrl: string;        // Required: Jira instance URL
  username: string;       // Required: Username or email
  apiToken: string;       // Required: API token
  timeout?: number;       // Optional: Request timeout (default: 10000ms)
  maxRetries?: number;    // Optional: Max retries (default: 3)
}
```

### 2. JiraSearchOptions Interface

```typescript
interface JiraSearchOptions {
  jql: string;            // Required: JQL query
  startAt?: number;       // Optional: Starting index (default: 0)
  maxResults?: number;    // Optional: Max results (default: 50, max: 100)
  fields?: string[];      // Optional: Fields to include
  expand?: string[];      // Optional: Fields to expand
}
```

## Common JQL Queries

### 1. Basic Queries

```typescript
// All issues in a project
'project = PROJ'

// Issues assigned to current user
'assignee = currentUser()'

// Issues created in the last 7 days
'created >= -7d'

// Issues with specific status
'status = "In Progress"'

// Issues with specific priority
'priority = High'
```

### 2. Advanced Queries

```typescript
// Issues assigned to current user in specific project
'project = PROJ AND assignee = currentUser()'

// Issues with specific labels
'labels in (bug, high-priority)'

// Issues updated in the last 24 hours
'updated >= -1d'

// Issues in specific components
'component = "Authentication"'

// Issues with specific issue type
'issuetype = Story'
```

### 3. Complex Queries

```typescript
// Issues assigned to current user with high priority
'assignee = currentUser() AND priority = High AND status != Done'

// Issues created by specific user
'reporter = "john.doe@example.com"'

// Issues with specific fix version
'fixVersion = "1.0.0"'

// Issues with text in summary
'summary ~ "authentication"'
```

## Testing

### 1. Unit Tests

```typescript
import { JiraClient } from '../src/JiraClient';
import { JiraCredentials } from '../src/types/JiraConfig';

describe('JiraClient', () => {
  let jiraClient: JiraClient;
  
  beforeEach(() => {
    const credentials: JiraCredentials = {
      baseUrl: 'https://test.atlassian.net',
      username: 'test@example.com',
      apiToken: 'test-token'
    };
    jiraClient = new JiraClient(credentials);
  });
  
  it('should get issue by key', async () => {
    const issue = await jiraClient.getIssue('TEST-123');
    expect(issue.key).toBe('TEST-123');
    expect(issue.summary).toBeDefined();
  });
  
  it('should search issues with JQL', async () => {
    const result = await jiraClient.searchIssues({
      jql: 'project = TEST'
    });
    expect(result.issues).toBeDefined();
    expect(result.total).toBeGreaterThanOrEqual(0);
  });
});
```

### 2. Integration Tests

```typescript
describe('JiraClient Integration', () => {
  let jiraClient: JiraClient;
  
  beforeAll(() => {
    const credentials: JiraCredentials = {
      baseUrl: process.env.JIRA_BASE_URL!,
      username: process.env.JIRA_USERNAME!,
      apiToken: process.env.JIRA_API_TOKEN!
    };
    jiraClient = new JiraClient(credentials);
  });
  
  it('should connect to real Jira instance', async () => {
    const issue = await jiraClient.getIssue('PROJ-1');
    expect(issue).toBeDefined();
    expect(issue.key).toMatch(/^[A-Z]+-\d+$/);
  });
});
```

## Troubleshooting

### 1. Common Issues

**Authentication Failed**
- Check your username and API token
- Ensure the API token is valid and not expired
- Verify the base URL is correct

**Issue Not Found**
- Check the issue key format (PROJ-123)
- Ensure the issue exists in the specified project
- Verify you have permission to view the issue

**Rate Limit Exceeded**
- Reduce the number of concurrent requests
- Increase the delay between requests
- Check your Jira instance rate limits

**Network Errors**
- Check your internet connection
- Verify the Jira instance is accessible
- Check firewall settings

### 2. Debug Mode

Enable debug logging to see detailed request/response information:

```typescript
const credentials: JiraCredentials = {
  baseUrl: 'https://your-domain.atlassian.net',
  username: 'your-email@example.com',
  apiToken: 'your-api-token',
  debug: true  // Enable debug logging
};
```

### 3. Performance Tuning

**Optimize Field Selection**
```typescript
// Only request needed fields
const searchResult = await jiraClient.searchIssues({
  jql: 'project = PROJ',
  fields: ['key', 'summary', 'status']  // Minimal fields
});
```

**Use Pagination for Large Results**
```typescript
// Get first 50 issues
const page1 = await jiraClient.searchIssues({
  jql: 'project = PROJ',
  startAt: 0,
  maxResults: 50
});

// Get next 50 issues
const page2 = await jiraClient.searchIssues({
  jql: 'project = PROJ',
  startAt: 50,
  maxResults: 50
});
```

## Security Best Practices

### 1. Credential Management

- Never commit credentials to version control
- Use environment variables for all sensitive data
- Rotate API tokens regularly
- Use least-privilege access

### 2. API Security

- Always use HTTPS
- Validate all inputs before making API calls
- Implement proper error handling
- Log security-relevant events

### 3. Data Protection

- Don't log sensitive data
- Sanitize user inputs
- Respect data retention policies
- Follow GDPR/privacy regulations

## Next Steps

1. **Explore the API**: Try different JQL queries and field combinations
2. **Build Your Application**: Use the client in your application
3. **Add Error Handling**: Implement comprehensive error handling
4. **Optimize Performance**: Use field selection and pagination
5. **Add Caching**: Implement caching for frequently accessed data
6. **Extend Functionality**: Add more Jira API endpoints as needed

## Support

- **Documentation**: Check the data model and API contracts
- **Issues**: Report bugs and feature requests
- **Examples**: See the test files for usage examples
- **Community**: Join the discussion forum

---

**Happy coding with the Simple Jira Client!** 🚀
