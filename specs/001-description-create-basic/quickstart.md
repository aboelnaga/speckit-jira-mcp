# Quickstart Guide: MCP Jira Confluence Server

**Date**: 2024-12-19  
**Feature**: Basic MCP Server for Jira and Confluence Data Orchestration

## Prerequisites

- Node.js 18+ installed
- Access to Jira and Confluence instances
- API tokens for both Jira and Confluence

## Installation

1. **Clone and install dependencies**:
   ```bash
   git clone <repository-url>
   cd speckit-jira-mcp
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Build the project**:
   ```bash
   npm run build
   ```

## Configuration

Create a `.env` file with the following configuration:

```env
# Jira Configuration
JIRA_BASE_URL=https://your-company.atlassian.net
JIRA_USERNAME=your-email@company.com
JIRA_API_TOKEN=your-jira-api-token

# Confluence Configuration
CONFLUENCE_BASE_URL=https://your-company.atlassian.net
CONFLUENCE_USERNAME=your-email@company.com
CONFLUENCE_API_TOKEN=your-confluence-api-token

# Server Configuration
MCP_SERVER_NAME=jira-confluence-server
MCP_SERVER_VERSION=1.0.0
LOG_LEVEL=info
MAX_CONCURRENT_REQUESTS=10
REQUEST_TIMEOUT=30000
```

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

### Using with MCP Client
The server uses stdio transport, so it can be used with any MCP-compatible client:

```bash
# Example with Claude Desktop
{
  "mcpServers": {
    "jira-confluence": {
      "command": "node",
      "args": ["dist/cli/index.js"],
      "env": {
        "JIRA_BASE_URL": "https://your-company.atlassian.net",
        "JIRA_USERNAME": "your-email@company.com",
        "JIRA_API_TOKEN": "your-jira-api-token",
        "CONFLUENCE_BASE_URL": "https://your-company.atlassian.net",
        "CONFLUENCE_USERNAME": "your-email@company.com",
        "CONFLUENCE_API_TOKEN": "your-confluence-api-token"
      }
    }
  }
}
```

## Available Tools

### 1. get_story_context
Retrieves comprehensive story context from Jira and Confluence.

**Parameters**:
- `query` (string, required): Search query for story context
- `includeConfluence` (boolean, optional): Include Confluence pages (default: true)
- `maxIssues` (integer, optional): Max Jira issues to return (default: 10)
- `maxPages` (integer, optional): Max Confluence pages to return (default: 5)

**Example**:
```json
{
  "method": "get_story_context",
  "params": {
    "query": "user authentication",
    "includeConfluence": true,
    "maxIssues": 5,
    "maxPages": 3
  }
}
```

### 2. search_issues
Search for Jira issues using JQL.

**Parameters**:
- `jql` (string, required): Jira Query Language query
- `maxResults` (integer, optional): Max results to return (default: 20)
- `fields` (array, optional): Specific fields to return

**Example**:
```json
{
  "method": "search_issues",
  "params": {
    "jql": "project = PROJ AND status = 'In Progress'",
    "maxResults": 10,
    "fields": ["id", "key", "summary", "status", "assignee"]
  }
}
```

## Testing the Server

### Unit Tests
```bash
npm test
```

### Integration Tests
```bash
npm run test:integration
```

### Manual Testing
You can test the server manually using a simple MCP client or by sending JSON-RPC messages via stdio:

```bash
# Start the server
npm start &

# Send a test request
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "get_story_context", "arguments": {"query": "test"}}}' | node dist/cli/index.js
```

## Troubleshooting

### Common Issues

1. **Authentication Errors**:
   - Verify API tokens are correct
   - Check that usernames match your Atlassian account
   - Ensure tokens have appropriate permissions

2. **Connection Errors**:
   - Verify base URLs are correct
   - Check network connectivity
   - Ensure firewall allows HTTPS connections

3. **Rate Limiting**:
   - The server includes built-in rate limiting
   - Adjust `MAX_CONCURRENT_REQUESTS` if needed
   - Monitor API usage in Atlassian admin

4. **Timeout Errors**:
   - Increase `REQUEST_TIMEOUT` in configuration
   - Check API response times
   - Consider reducing `maxIssues` or `maxPages` parameters

### Debug Mode

Enable debug logging:
```bash
LOG_LEVEL=debug npm start
```

### Health Check

The server provides a health check endpoint:
```bash
curl -X POST http://localhost:3000/health
```

## Performance Tuning

### Configuration Options

- `MAX_CONCURRENT_REQUESTS`: Adjust based on your API limits
- `REQUEST_TIMEOUT`: Balance between responsiveness and reliability
- `CACHE_TTL`: Enable caching for frequently accessed data

### Monitoring

The server logs performance metrics:
- Request duration
- API call counts
- Error rates
- Memory usage

## Security Considerations

1. **API Tokens**: Store securely, never commit to version control
2. **Environment Variables**: Use proper environment variable management
3. **Network**: Use HTTPS for all API communications
4. **Logging**: Avoid logging sensitive data

## Next Steps

1. **Customize Tools**: Add new tools for specific use cases
2. **Extend Data Model**: Add more fields to StoryContext
3. **Add Caching**: Implement response caching for better performance
4. **Monitoring**: Add application performance monitoring
5. **Documentation**: Generate API documentation from contracts

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Review the logs for error details
3. Check the MCP protocol compliance
4. Verify Atlassian API connectivity
