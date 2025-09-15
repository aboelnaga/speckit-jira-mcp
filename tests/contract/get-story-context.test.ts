import { describe, it, expect, beforeAll } from '@jest/globals';
import { mockJiraConfig, mockConfluenceConfig } from '../helpers/testConfig.js';

describe('Get Story Context Tool Contract', () => {
  let getStoryContextTool: any;

  beforeAll(async () => {
    // This will fail initially - no implementation yet
    const { GetStoryContextTool } = await import('../../src/tools/GetStoryContextTool.js');
    getStoryContextTool = new GetStoryContextTool(mockJiraConfig, mockConfluenceConfig);
  });

  describe('Parameter Validation', () => {
    it('should accept valid parameters', async () => {
      const params = {
        query: 'user authentication',
        includeConfluence: true,
        maxIssues: 5,
        maxPages: 3,
      };

      const result = await getStoryContextTool.execute(params);
      expect(result).toBeDefined();
    });

    it('should use default values for optional parameters', async () => {
      const params = {
        query: 'test query',
      };

      const result = await getStoryContextTool.execute(params);
      expect(result).toBeDefined();
    });

    it('should reject missing required query parameter', async () => {
      const params = {
        includeConfluence: true,
      };

      await expect(getStoryContextTool.execute(params)).rejects.toThrow(
        'query parameter is required'
      );
    });

    it('should reject empty query parameter', async () => {
      const params = {
        query: '',
      };

      await expect(getStoryContextTool.execute(params)).rejects.toThrow(
        'query parameter cannot be empty'
      );
    });

    it('should reject invalid maxIssues parameter', async () => {
      const params = {
        query: 'test',
        maxIssues: -1,
      };

      await expect(getStoryContextTool.execute(params)).rejects.toThrow(
        'maxIssues must be between 1 and 50'
      );
    });

    it('should reject invalid maxPages parameter', async () => {
      const params = {
        query: 'test',
        maxPages: 100,
      };

      await expect(getStoryContextTool.execute(params)).rejects.toThrow(
        'maxPages must be between 1 and 20'
      );
    });
  });

  describe('Response Structure', () => {
    it('should return StoryContext with required fields', async () => {
      const params = {
        query: 'test query',
      };

      const result = await getStoryContextTool.execute(params);

      expect(result).toMatchObject({
        jiraIssues: expect.any(Array),
        confluencePages: expect.any(Array),
        relationships: expect.any(Array),
        metadata: expect.objectContaining({
          totalIssues: expect.any(Number),
          totalPages: expect.any(Number),
          searchQuery: 'test query',
          searchDuration: expect.any(Number),
          apiCalls: expect.any(Number),
        }),
        retrievedAt: expect.any(Date),
        source: expect.any(String),
      });
    });

    it('should return valid JiraIssue objects', async () => {
      const params = {
        query: 'test query',
      };

      const result = await getStoryContextTool.execute(params);
      const jiraIssue = result.jiraIssues[0];

      if (jiraIssue) {
        expect(jiraIssue).toMatchObject({
          id: expect.any(String),
          key: expect.any(String),
          title: expect.any(String),
          status: expect.any(String),
          created: expect.any(Date),
          updated: expect.any(Date),
          url: expect.stringMatching(/^https?:\/\/.+/),
          project: expect.any(String),
        });
      }
    });

    it('should return valid ConfluencePage objects', async () => {
      const params = {
        query: 'test query',
        includeConfluence: true,
      };

      const result = await getStoryContextTool.execute(params);
      const confluencePage = result.confluencePages[0];

      if (confluencePage) {
        expect(confluencePage).toMatchObject({
          id: expect.any(String),
          title: expect.any(String),
          content: expect.any(String),
          author: expect.any(String),
          lastModified: expect.any(Date),
          url: expect.stringMatching(/^https?:\/\/.+/),
          space: expect.any(String),
          version: expect.any(Number),
        });
      }
    });
  });

  describe('Error Scenarios', () => {
    it('should handle Jira API errors gracefully', async () => {
      // Mock Jira API error
      const params = {
        query: 'error-query',
      };

      const result = await getStoryContextTool.execute(params);
      expect(result.metadata.errors.some(error => error.includes('Jira API error'))).toBe(true);
    });

    it('should handle Confluence API errors gracefully', async () => {
      // Mock Confluence API error
      const params = {
        query: 'confluence-error',
        includeConfluence: true,
      };

      const result = await getStoryContextTool.execute(params);
      expect(result.metadata.errors.some(error => error.includes('Confluence API error'))).toBe(true);
    });
  });
});
