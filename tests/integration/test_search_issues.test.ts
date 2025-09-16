import { MockJiraClient } from '../__mocks__/JiraClient';
import { JiraSearchOptions } from '../../src/types/JiraSearchResult';

describe('Integration Test: Search Issues with JQL', () => {
  let jiraClient: MockJiraClient;

  beforeAll(() => {
    jiraClient = new MockJiraClient();
  });

  beforeEach(() => {
    jiraClient.reset();
  });

  describe('Successful Search Operations', () => {
    it('should search issues with basic JQL', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      });
      
      expect(result).toBeDefined();
      expect(result.issues).toBeDefined();
      expect(Array.isArray(result.issues)).toBe(true);
      expect(result.total).toBeGreaterThanOrEqual(0);
      expect(result.startAt).toBe(0);
      expect(result.maxResults).toBeGreaterThan(0);
    });

    it('should search issues with status filter', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ AND status = "To Do"' 
      });
      
      expect(result).toBeDefined();
      expect(result.issues).toBeDefined();
      expect(result.total).toBeGreaterThanOrEqual(0);
    });

    it('should search issues with assignee filter', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ AND assignee = currentUser()' 
      });
      
      expect(result).toBeDefined();
      expect(result.issues).toBeDefined();
      expect(result.total).toBeGreaterThanOrEqual(0);
    });

    it('should search issues with date filter', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ AND created >= -7d' 
      });
      
      expect(result).toBeDefined();
      expect(result.issues).toBeDefined();
      expect(result.total).toBeGreaterThanOrEqual(0);
    });

    it('should search issues with priority filter', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ AND priority = High' 
      });
      
      expect(result).toBeDefined();
      expect(result.issues).toBeDefined();
      expect(result.total).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Pagination', () => {
    it('should handle pagination with startAt and maxResults', async () => {
      const page1 = await jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        startAt: 0,
        maxResults: 10
      });
      
      expect(page1.startAt).toBe(0);
      expect(page1.maxResults).toBe(10);
      expect(page1.issues.length).toBeLessThanOrEqual(10);
      
      if (page1.total > 10) {
        const page2 = await jiraClient.searchIssues({ 
          jql: 'project = PROJ',
          startAt: 10,
          maxResults: 10
        });
        
        expect(page2.startAt).toBe(10);
        expect(page2.maxResults).toBe(10);
        expect(page2.issues.length).toBeLessThanOrEqual(10);
      }
    });

    it('should handle large result sets', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        maxResults: 100
      });
      
      expect(result.maxResults).toBe(100);
      expect(result.issues.length).toBeLessThanOrEqual(100);
    });
  });

  describe('Field Selection', () => {
    it('should return only specified fields', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        fields: ['key', 'summary', 'status']
      });
      
      expect(result.issues).toBeDefined();
      if (result.issues.length > 0) {
        const issue = result.issues[0]!;
        expect(issue).toBeDefined();
        expect(issue.key).toBeDefined();
        expect(issue.summary).toBeDefined();
        expect(issue.status).toBeDefined();
      }
    });

    it('should return expanded fields when requested', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        expand: ['changelog', 'renderedFields']
      });
      
      expect(result.issues).toBeDefined();
      expect(result.expand).toBeDefined();
    });
  });

  describe('Complex JQL Queries', () => {
    it('should handle AND conditions', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ AND status = "In Progress" AND assignee = currentUser()' 
      });
      
      expect(result).toBeDefined();
      expect(result.issues).toBeDefined();
      expect(result.total).toBeGreaterThanOrEqual(0);
    });

    it('should handle OR conditions', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ AND (status = "To Do" OR status = "In Progress")' 
      });
      
      expect(result).toBeDefined();
      expect(result.issues).toBeDefined();
      expect(result.total).toBeGreaterThanOrEqual(0);
    });

    it('should handle text search', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ AND summary ~ "test"' 
      });
      
      expect(result).toBeDefined();
      expect(result.issues).toBeDefined();
      expect(result.total).toBeGreaterThanOrEqual(0);
    });

    it('should handle label filters', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ AND labels in (bug, enhancement)' 
      });
      
      expect(result).toBeDefined();
      expect(result.issues).toBeDefined();
      expect(result.total).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Error Scenarios', () => {
    it('should handle invalid JQL syntax', async () => {
      await expect(jiraClient.searchIssues({ 
        jql: 'invalid jql syntax' 
      })).rejects.toThrow();
    });

    it('should handle empty JQL query', async () => {
      await expect(jiraClient.searchIssues({ 
        jql: '' 
      })).rejects.toThrow();
    });

    it('should handle authentication failure', async () => {
      jiraClient.simulateError('AuthenticationError');
      await expect(jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      })).rejects.toThrow();
    });

    it('should handle network timeout', async () => {
      jiraClient.simulateError('NetworkError');
      await expect(jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      })).rejects.toThrow();
    });
  });

  describe('Data Validation', () => {
    it('should return valid issue objects', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        maxResults: 5
      });
      
      expect(result.issues).toBeDefined();
      if (result.issues.length > 0) {
        const issue = result.issues[0]!;
        expect(issue).toBeDefined();
        expect(issue.key).toMatch(/^[A-Z]+-\d+$/);
        expect(issue.summary).toBeDefined();
        expect(issue.status).toBeDefined();
        expect(issue.created).toBeInstanceOf(Date);
        expect(issue.updated).toBeInstanceOf(Date);
      }
    });

    it('should return consistent pagination data', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        startAt: 0,
        maxResults: 10
      });
      
      expect(result.startAt).toBe(0);
      expect(result.maxResults).toBe(10);
      expect(result.total).toBeGreaterThanOrEqual(result.issues.length);
    });
  });

  describe('Performance', () => {
    it('should complete search within acceptable time', async () => {
      const startTime = Date.now();
      await jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        maxResults: 50
      });
      const endTime = Date.now();
      
      const duration = endTime - startTime;
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty results', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = NONEXISTENT' 
      });
      
      expect(result.issues).toEqual([]);
      expect(result.total).toBe(0);
    });

    it('should handle maximum results limit', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        maxResults: 100
      });
      
      expect(result.maxResults).toBe(100);
      expect(result.issues.length).toBeLessThanOrEqual(100);
    });
  });
});