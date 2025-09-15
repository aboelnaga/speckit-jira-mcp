import { describe, it, expect, beforeAll } from '@jest/globals';
import { mockServerConfig } from '../helpers/testConfig.js';

describe('MCP Tools API Contract', () => {
  let mcpServer: any;

  beforeAll(async () => {
    // This will fail initially - no implementation yet
    const { MCPServer } = await import('../../src/server/MCPServer.js');
    mcpServer = new MCPServer(mockServerConfig);
  });

  describe('Tool Registration', () => {
    it('should register get_story_context tool', async () => {
      const tools = await mcpServer.listTools();
      expect(tools).toContainEqual(
        expect.objectContaining({
          name: 'get_story_context',
          description: expect.stringContaining('story context'),
        })
      );
    });

    it('should register search_issues tool', async () => {
      const tools = await mcpServer.listTools();
      expect(tools).toContainEqual(
        expect.objectContaining({
          name: 'search_issues',
          description: expect.stringContaining('Jira issues'),
        })
      );
    });
  });

  describe('Tool Execution', () => {
    it('should execute get_story_context tool with valid parameters', async () => {
      const result = await mcpServer.callTool('get_story_context', {
        query: 'test query',
        includeConfluence: true,
        maxIssues: 5,
        maxPages: 3,
      });

      expect(result).toMatchObject({
        success: true,
        data: expect.objectContaining({
          jiraIssues: expect.any(Array),
          confluencePages: expect.any(Array),
          relationships: expect.any(Array),
          retrievedAt: expect.any(String),
          source: expect.any(String),
        }),
      });
    });

    it('should execute search_issues tool with valid JQL', async () => {
      const result = await mcpServer.callTool('search_issues', {
        jql: 'project = TEST',
        maxResults: 10,
        fields: ['id', 'key', 'summary'],
      });

      expect(result).toMatchObject({
        success: true,
        data: expect.any(Array),
        total: expect.any(Number),
      });
    });
  });

  describe('Error Handling', () => {
    it('should return error for invalid tool name', async () => {
      const result = await mcpServer.callTool('invalid_tool', {});
      expect(result).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'TOOL_NOT_FOUND',
          message: expect.any(String),
        }),
      });
    });

    it('should return error for missing required parameters', async () => {
      const result = await mcpServer.callTool('get_story_context', {});
      expect(result).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'VALIDATION_ERROR',
          message: expect.stringContaining('query'),
        }),
      });
    });
  });
});
