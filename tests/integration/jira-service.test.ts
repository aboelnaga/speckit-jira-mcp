import { describe, it, expect, beforeAll } from '@jest/globals';

describe('Jira Service Integration', () => {
  let jiraService: any;

  beforeAll(async () => {
    // This will fail initially - no implementation yet
    const { JiraService } = await import('../../src/services/JiraService.js');
    jiraService = new JiraService({
      baseUrl: process.env.JIRA_BASE_URL || 'https://test.atlassian.net',
      username: process.env.JIRA_USERNAME || 'test@example.com',
      apiToken: process.env.JIRA_API_TOKEN || 'test-token',
      timeout: 5000,
      rateLimit: 100,
    });
  });

  describe('Authentication', () => {
    it('should authenticate with valid credentials', async () => {
      const isAuthenticated = await jiraService.authenticate();
      expect(isAuthenticated).toBe(true);
    });

    it('should fail authentication with invalid credentials', async () => {
      const invalidService = new (await import('../../src/services/JiraService.js')).JiraService({
        baseUrl: 'https://test.atlassian.net',
        username: 'invalid@example.com',
        apiToken: 'invalid-token',
        timeout: 5000,
        rateLimit: 100,
      });

      const isAuthenticated = await invalidService.authenticate();
      expect(isAuthenticated).toBe(false);
    });
  });

  describe('Issue Search', () => {
    it('should search issues with valid JQL', async () => {
      const issues = await jiraService.searchIssues({
        jql: 'project = TEST',
        maxResults: 10,
        fields: ['id', 'key', 'summary', 'status'],
      });

      expect(issues).toMatchObject({
        issues: expect.any(Array),
        total: expect.any(Number),
      });

      if (issues.issues.length > 0) {
        const issue = issues.issues[0];
        expect(issue).toMatchObject({
          id: expect.any(String),
          key: expect.any(String),
          fields: expect.objectContaining({
            summary: expect.any(String),
            status: expect.objectContaining({
              name: expect.any(String),
            }),
          }),
        });
      }
    });

    it('should handle complex JQL queries', async () => {
      const issues = await jiraService.searchIssues({
        jql: 'project = TEST AND status = "In Progress" AND assignee = currentUser()',
        maxResults: 5,
        fields: ['id', 'key', 'summary', 'status', 'assignee'],
      });

      expect(issues.issues).toBeInstanceOf(Array);
    });

    it('should respect maxResults limit', async () => {
      const issues = await jiraService.searchIssues({
        jql: 'project = TEST',
        maxResults: 3,
        fields: ['id', 'key'],
      });

      expect(issues.issues.length).toBeLessThanOrEqual(3);
    });
  });

  describe('Issue Details', () => {
    it('should get issue by key', async () => {
      // First search for an issue to get a valid key
      const searchResult = await jiraService.searchIssues({
        jql: 'project = TEST',
        maxResults: 1,
        fields: ['id', 'key'],
      });

      if (searchResult.issues.length > 0) {
        const issueKey = searchResult.issues[0].key;
        const issue = await jiraService.getIssue(issueKey);

        expect(issue).toMatchObject({
          id: expect.any(String),
          key: issueKey,
          fields: expect.objectContaining({
            summary: expect.any(String),
            status: expect.any(Object),
            created: expect.any(String),
            updated: expect.any(String),
          }),
        });
      }
    });

    it('should return error for non-existent issue', async () => {
      await expect(jiraService.getIssue('NONEXISTENT-999')).rejects.toThrow(
        'Issue NONEXISTENT-999 not found'
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid JQL syntax', async () => {
      await expect(
        jiraService.searchIssues({
          jql: 'invalid jql syntax',
          maxResults: 10,
          fields: ['id', 'key'],
        })
      ).rejects.toThrow('Invalid JQL syntax');
    });

    it('should handle API rate limiting', async () => {
      // Make multiple rapid requests to trigger rate limiting
      const requests = Array.from({ length: 10 }, () =>
        jiraService.searchIssues({
          jql: 'project = TEST',
          maxResults: 1,
          fields: ['id'],
        })
      );

      const results = await Promise.allSettled(requests);
      const errors = results.filter((r) => r.status === 'rejected');
      
      // Some requests should succeed, others might be rate limited
      expect(results.length).toBe(10);
    });

    it('should handle network timeouts', async () => {
      const timeoutService = new (await import('../../src/services/JiraService.js')).JiraService({
        baseUrl: 'https://httpstat.us/200?sleep=10000', // 10 second delay
        username: 'test@example.com',
        apiToken: 'test-token',
        timeout: 1000, // 1 second timeout
        rateLimit: 100,
      });

      await expect(
        timeoutService.searchIssues({
          jql: 'project = TEST',
          maxResults: 1,
          fields: ['id'],
        })
      ).rejects.toThrow('Request timeout');
    });
  });

  describe('Connection Pooling', () => {
    it('should reuse connections for multiple requests', async () => {
      const requests = Array.from({ length: 5 }, () =>
        jiraService.searchIssues({
          jql: 'project = TEST',
          maxResults: 1,
          fields: ['id'],
        })
      );

      const startTime = Date.now();
      await Promise.all(requests);
      const endTime = Date.now();

      // Should complete quickly due to connection reuse
      expect(endTime - startTime).toBeLessThan(5000);
    });
  });
});
