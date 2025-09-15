import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { mockServerConfig } from '../helpers/testConfig.js';

describe('MCP Server Integration', () => {
  let mcpServer: any;

  beforeAll(async () => {
    // This will fail initially - no implementation yet
    const { MCPServer } = await import('../../src/server/MCPServer.js');
    mcpServer = new MCPServer(mockServerConfig);
    await mcpServer.start();
  });

  afterAll(async () => {
    if (mcpServer) {
      await mcpServer.stop();
    }
  });

  describe('Server Startup', () => {
    it('should start successfully', async () => {
      expect(mcpServer.isRunning()).toBe(true);
    });

    it('should register all required tools', async () => {
      const tools = await mcpServer.listTools();
      expect(tools).toHaveLength(2);
      expect(tools.map((t: any) => t.name)).toEqual([
        'get_story_context',
        'search_issues',
      ]);
    });

    it('should handle stdio transport', async () => {
      // Test that server can handle stdio input/output
      const testMessage = {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/list',
      };

      const response = await mcpServer.handleMessage(JSON.stringify(testMessage));
      const parsed = JSON.parse(response);
      expect(parsed.result).toBeDefined();
    });
  });

  describe('Tool Execution Flow', () => {
    it('should execute get_story_context end-to-end', async () => {
      const message = {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'get_story_context',
          arguments: {
            query: 'integration test',
            includeConfluence: true,
            maxIssues: 3,
            maxPages: 2,
          },
        },
      };

      const response = await mcpServer.handleMessage(JSON.stringify(message));
      const parsed = JSON.parse(response);

      expect(parsed.result).toMatchObject({
        success: true,
        data: expect.objectContaining({
          jiraIssues: expect.any(Array),
          confluencePages: expect.any(Array),
          relationships: expect.any(Array),
        }),
      });
    });

    it('should execute search_issues end-to-end', async () => {
      const message = {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: {
          name: 'search_issues',
          arguments: {
            jql: 'project = TEST',
            maxResults: 5,
            fields: ['id', 'key', 'summary'],
          },
        },
      };

      const response = await mcpServer.handleMessage(JSON.stringify(message));
      const parsed = JSON.parse(response);

      expect(parsed.result).toMatchObject({
        success: true,
        data: expect.any(Array),
        total: expect.any(Number),
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid JSON-RPC messages', async () => {
      const response = await mcpServer.handleMessage('invalid json');
      const parsed = JSON.parse(response);

      expect(parsed.error).toMatchObject({
        code: -32700,
        message: 'Parse error',
      });
    });

    it('should handle unknown methods', async () => {
      const message = {
        jsonrpc: '2.0',
        id: 1,
        method: 'unknown_method',
      };

      const response = await mcpServer.handleMessage(JSON.stringify(message));
      const parsed = JSON.parse(response);

      expect(parsed.error).toMatchObject({
        code: -32601,
        message: 'Method not found',
      });
    });

    it('should handle tool execution errors', async () => {
      const message = {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'get_story_context',
          arguments: {
            // Missing required query parameter
          },
        },
      };

      const response = await mcpServer.handleMessage(JSON.stringify(message));
      const parsed = JSON.parse(response);

      expect(parsed.error).toMatchObject({
        code: -32602,
        message: 'Invalid params',
      });
    });
  });

  describe('Concurrent Requests', () => {
    it('should handle multiple concurrent tool calls', async () => {
      const requests = Array.from({ length: 5 }, (_, i) => ({
        jsonrpc: '2.0',
        id: i + 1,
        method: 'tools/call',
        params: {
          name: 'get_story_context',
          arguments: {
            query: `concurrent test ${i}`,
          },
        },
      }));

      const responses = await Promise.all(
        requests.map((req) => mcpServer.handleMessage(JSON.stringify(req)))
      );

      responses.forEach((response) => {
        const parsed = JSON.parse(response);
        expect(parsed.result).toBeDefined();
      });
    });
  });

  describe('Server Shutdown', () => {
    it('should stop gracefully', async () => {
      await mcpServer.stop();
      expect(mcpServer.isRunning()).toBe(false);
    });
  });
});
