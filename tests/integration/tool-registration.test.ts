import { describe, it, expect, beforeAll } from '@jest/globals';
import { mockJiraConfig, mockConfluenceConfig } from '../helpers/testConfig.js';

describe('Tool Registration Integration', () => {
  let toolRegistry: any;

  beforeAll(async () => {
    // This will fail initially - no implementation yet
    const { MCPToolRegistry } = await import('../../src/services/MCPToolRegistry.js');
    toolRegistry = new MCPToolRegistry();
  });

  describe('Tool Registration', () => {
    it('should register GetStoryContextTool', async () => {
      const { GetStoryContextTool } = await import('../../src/tools/GetStoryContextTool.js');
      const tool = new GetStoryContextTool(mockJiraConfig, mockConfluenceConfig);
      
      toolRegistry.registerTool(tool);
      
      const tools = toolRegistry.getRegisteredTools();
      expect(tools).toContainEqual(
        expect.objectContaining({
          name: 'get_story_context',
          description: expect.stringContaining('story context'),
        })
      );
    });

    it('should register SearchIssuesTool', async () => {
      const { SearchIssuesTool } = await import('../../src/tools/SearchIssuesTool.js');
      const tool = new SearchIssuesTool(mockJiraConfig);
      
      toolRegistry.registerTool(tool);
      
      const tools = toolRegistry.getRegisteredTools();
      expect(tools).toContainEqual(
        expect.objectContaining({
          name: 'search_issues',
          description: expect.stringContaining('Jira issues'),
        })
      );
    });

    it('should prevent duplicate tool registration', async () => {
      const { GetStoryContextTool } = await import('../../src/tools/GetStoryContextTool.js');
      const tool1 = new GetStoryContextTool();
      const tool2 = new GetStoryContextTool();
      
      toolRegistry.registerTool(tool1);
      
      expect(() => {
        toolRegistry.registerTool(tool2);
      }).toThrow('Tool get_story_context is already registered');
    });
  });

  describe('Tool Discovery', () => {
    it('should list all registered tools', async () => {
      const tools = toolRegistry.getRegisteredTools();
      
      expect(tools).toHaveLength(2);
      expect(tools.map((t: any) => t.name)).toEqual([
        'get_story_context',
        'search_issues',
      ]);
    });

    it('should get tool by name', async () => {
      const tool = toolRegistry.getTool('get_story_context');
      
      expect(tool).toBeDefined();
      expect(tool.name).toBe('get_story_context');
    });

    it('should return undefined for non-existent tool', async () => {
      const tool = toolRegistry.getTool('non_existent_tool');
      
      expect(tool).toBeUndefined();
    });
  });

  describe('Tool Execution', () => {
    it('should execute get_story_context tool', async () => {
      const result = await toolRegistry.executeTool('get_story_context', {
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
        }),
      });
    });

    it('should execute search_issues tool', async () => {
      const result = await toolRegistry.executeTool('search_issues', {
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

    it('should handle tool execution errors', async () => {
      const result = await toolRegistry.executeTool('get_story_context', {
        // Missing required query parameter
      });

      expect(result).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'VALIDATION_ERROR',
          message: expect.stringContaining('query'),
        }),
      });
    });

    it('should return error for non-existent tool execution', async () => {
      const result = await toolRegistry.executeTool('non_existent_tool', {});

      expect(result).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'TOOL_NOT_FOUND',
          message: expect.stringContaining('not found'),
        }),
      });
    });
  });

  describe('Tool Metadata', () => {
    it('should provide tool schema information', async () => {
      const tool = toolRegistry.getTool('get_story_context');
      const schema = toolRegistry.getToolSchema('get_story_context');

      expect(schema).toMatchObject({
        name: 'get_story_context',
        description: expect.any(String),
        inputSchema: expect.objectContaining({
          type: 'object',
          properties: expect.objectContaining({
            query: expect.any(Object),
            includeConfluence: expect.any(Object),
            maxIssues: expect.any(Object),
            maxPages: expect.any(Object),
          }),
          required: expect.arrayContaining(['query']),
        }),
      });
    });

    it('should provide tool parameter validation', async () => {
      const isValid = toolRegistry.validateToolParameters('get_story_context', {
        query: 'test',
        includeConfluence: true,
      });

      expect(isValid).toBe(true);
    });

    it('should reject invalid tool parameters', async () => {
      const isValid = toolRegistry.validateToolParameters('get_story_context', {
        // Missing required query parameter
        includeConfluence: true,
      });

      expect(isValid).toBe(false);
    });
  });

  describe('Tool Lifecycle', () => {
    it('should initialize tools on registration', async () => {
      const { GetStoryContextTool } = await import('../../src/tools/GetStoryContextTool.js');
      const tool = new GetStoryContextTool();
      
      const initSpy = jest.spyOn(tool, 'initialize');
      toolRegistry.registerTool(tool);
      
      expect(initSpy).toHaveBeenCalled();
    });

    it('should cleanup tools on unregistration', async () => {
      const { GetStoryContextTool } = await import('../../src/tools/GetStoryContextTool.js');
      const tool = new GetStoryContextTool();
      
      toolRegistry.registerTool(tool);
      
      const cleanupSpy = jest.spyOn(tool, 'cleanup');
      toolRegistry.unregisterTool('get_story_context');
      
      expect(cleanupSpy).toHaveBeenCalled();
    });
  });

  describe('Concurrent Tool Execution', () => {
    it('should handle multiple concurrent tool executions', async () => {
      const requests = Array.from({ length: 5 }, (_, i) =>
        toolRegistry.executeTool('get_story_context', {
          query: `concurrent test ${i}`,
        })
      );

      const results = await Promise.all(requests);

      results.forEach((result) => {
        expect(result.success).toBe(true);
      });
    });

    it('should maintain tool state during concurrent execution', async () => {
      const requests = Array.from({ length: 3 }, () =>
        toolRegistry.executeTool('search_issues', {
          jql: 'project = TEST',
          maxResults: 1,
        })
      );

      const results = await Promise.all(requests);

      // All requests should succeed independently
      results.forEach((result) => {
        expect(result.success).toBe(true);
      });
    });
  });
});
