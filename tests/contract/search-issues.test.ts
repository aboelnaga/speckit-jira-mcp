import { describe, it, expect, beforeAll } from '@jest/globals';
import { mockJiraConfig } from '../helpers/testConfig.js';

describe('Search Issues Tool Contract', () => {
  let searchIssuesTool: any;

  beforeAll(async () => {
    // This will fail initially - no implementation yet
    const { SearchIssuesTool } = await import('../../src/tools/SearchIssuesTool.js');
    searchIssuesTool = new SearchIssuesTool(mockJiraConfig);
  });

  describe('Parameter Validation', () => {
    it('should accept valid JQL query', async () => {
      const params = {
        jql: 'project = TEST AND status = "In Progress"',
        maxResults: 10,
        fields: ['id', 'key', 'summary', 'status'],
      };

      const result = await searchIssuesTool.execute(params);
      expect(result).toBeDefined();
    });

    it('should use default values for optional parameters', async () => {
      const params = {
        jql: 'project = TEST',
      };

      const result = await searchIssuesTool.execute(params);
      expect(result).toBeDefined();
    });

    it('should reject missing required jql parameter', async () => {
      const params = {
        maxResults: 10,
      };

      await expect(searchIssuesTool.execute(params)).rejects.toThrow(
        'jql parameter is required'
      );
    });

    it('should reject empty jql parameter', async () => {
      const params = {
        jql: '',
      };

      await expect(searchIssuesTool.execute(params)).rejects.toThrow(
        'jql parameter cannot be empty'
      );
    });

    it('should reject invalid maxResults parameter', async () => {
      const params = {
        jql: 'project = TEST',
        maxResults: 0,
      };

      await expect(searchIssuesTool.execute(params)).rejects.toThrow(
        'maxResults must be between 1 and 100'
      );
    });

    it('should reject invalid fields parameter', async () => {
      const params = {
        jql: 'project = TEST',
        fields: 'invalid',
      };

      await expect(searchIssuesTool.execute(params)).rejects.toThrow(
        'fields must be an array of strings'
      );
    });
  });

  describe('Response Structure', () => {
    it('should return SearchIssuesResponse with required fields', async () => {
      const params = {
        jql: 'project = TEST',
      };

      const result = await searchIssuesTool.execute(params);

      expect(result).toMatchObject({
        success: true,
        data: expect.any(Array),
        total: expect.any(Number),
      });
    });

    it('should return valid JiraIssue objects in data array', async () => {
      const params = {
        jql: 'project = TEST',
        fields: ['id', 'key', 'summary', 'status', 'assignee'],
      };

      const result = await searchIssuesTool.execute(params);
      const jiraIssue = result.data[0];

      if (jiraIssue) {
        expect(jiraIssue).toMatchObject({
          id: expect.any(String),
          key: expect.any(String),
          title: expect.any(String),
          status: expect.any(String),
          created: expect.any(String),
          updated: expect.any(String),
          url: expect.stringMatching(/^https?:\/\/.+/),
          project: expect.any(String),
        });
      }
    });

    it('should respect maxResults limit', async () => {
      const params = {
        jql: 'project = TEST',
        maxResults: 5,
      };

      const result = await searchIssuesTool.execute(params);
      expect(result.data.length).toBeLessThanOrEqual(5);
    });

    it('should return only requested fields', async () => {
      const params = {
        jql: 'project = TEST',
        fields: ['id', 'key', 'summary'],
      };

      const result = await searchIssuesTool.execute(params);
      const jiraIssue = result.data[0];

      if (jiraIssue) {
        expect(Object.keys(jiraIssue)).toEqual(
          expect.arrayContaining(['id', 'key', 'title'])
        );
        expect(jiraIssue).not.toHaveProperty('description');
        expect(jiraIssue).not.toHaveProperty('assignee');
      }
    });
  });

  describe('JQL Query Validation', () => {
    it('should accept valid JQL syntax', async () => {
      const validQueries = [
        'project = TEST',
        'status = "In Progress"',
        'assignee = currentUser()',
        'created >= -7d',
        'project = TEST AND status = "Done"',
        'summary ~ "bug" OR description ~ "error"',
      ];

      for (const jql of validQueries) {
        const params = { jql };
        const result = await searchIssuesTool.execute(params);
        expect(result.success).toBe(true);
      }
    });

    it('should handle complex JQL queries', async () => {
      const params = {
        jql: 'project = TEST AND (status = "In Progress" OR status = "To Do") AND assignee = currentUser()',
        maxResults: 20,
      };

      const result = await searchIssuesTool.execute(params);
      expect(result.success).toBe(true);
    });
  });

  describe('Error Scenarios', () => {
    it('should handle invalid JQL syntax', async () => {
      const params = {
        jql: 'invalid jql syntax',
      };

      const result = await searchIssuesTool.execute(params);
      expect(result).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'JQL_ERROR',
          message: expect.stringContaining('JQL'),
        }),
      });
    });

    it('should handle Jira API errors gracefully', async () => {
      const params = {
        jql: 'error-query',
      };

      const result = await searchIssuesTool.execute(params);
      expect(result).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'JIRA_API_ERROR',
          message: expect.any(String),
        }),
      });
    });

    it('should handle timeout errors', async () => {
      const params = {
        jql: 'timeout-query',
      };

      const result = await searchIssuesTool.execute(params);
      expect(result).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'TIMEOUT_ERROR',
          message: expect.stringContaining('timeout'),
        }),
      });
    });
  });
});
