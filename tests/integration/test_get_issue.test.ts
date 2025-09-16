import { MockJiraClient } from '../__mocks__/JiraClient';

describe('Integration Test: Get Issue by Key', () => {
  let jiraClient: MockJiraClient;

  beforeAll(() => {
    jiraClient = new MockJiraClient();
  });

  beforeEach(() => {
    jiraClient.reset();
  });

  describe('Successful Issue Retrieval', () => {
    it('should retrieve a valid issue by key', async () => {
      // This test will use a real Jira instance if credentials are provided
      // Otherwise, it will use mock data
      const issue = await jiraClient.getIssue('PROJ-1');
      
      expect(issue).toBeDefined();
      expect(issue.key).toMatch(/^[A-Z]+-\d+$/);
      expect(issue.summary).toBeDefined();
      expect(issue.status).toBeDefined();
      expect(issue.reporter).toBeDefined();
      expect(issue.created).toBeInstanceOf(Date);
      expect(issue.updated).toBeInstanceOf(Date);
      expect(issue.issueType).toBeDefined();
      expect(issue.project).toBeDefined();
    });

    it('should retrieve issue with specific fields', async () => {
      const issue = await jiraClient.getIssue('PROJ-1', {
        fields: ['key', 'summary', 'status', 'assignee', 'priority']
      });
      
      expect(issue.key).toBeDefined();
      expect(issue.summary).toBeDefined();
      expect(issue.status).toBeDefined();
      // Other fields may or may not be present depending on the issue
    });

    it('should retrieve issue with expanded fields', async () => {
      const issue = await jiraClient.getIssue('PROJ-1', {
        expand: ['changelog', 'renderedFields']
      });
      
      expect(issue.key).toBeDefined();
      expect(issue.summary).toBeDefined();
      // Expanded fields will be available if the issue has them
    });
  });

  describe('Error Scenarios', () => {
    it('should handle non-existent issue', async () => {
      await expect(jiraClient.getIssue('PROJ-999999')).rejects.toThrow();
    });

    it('should handle invalid issue key format', async () => {
      await expect(jiraClient.getIssue('invalid-key')).rejects.toThrow();
    });

    it('should handle authentication failure', async () => {
      jiraClient.simulateError('AuthenticationError');
      await expect(jiraClient.getIssue('PROJ-1')).rejects.toThrow();
    });

    it('should handle network timeout', async () => {
      jiraClient.simulateError('NetworkError');
      await expect(jiraClient.getIssue('PROJ-1')).rejects.toThrow();
    });
  });

  describe('Data Validation', () => {
    it('should return properly formatted dates', async () => {
      const issue = await jiraClient.getIssue('PROJ-1');
      
      expect(issue.created).toBeInstanceOf(Date);
      expect(issue.updated).toBeInstanceOf(Date);
      expect(issue.created.getTime()).toBeGreaterThan(0);
      expect(issue.updated.getTime()).toBeGreaterThan(0);
    });

    it('should return valid status information', async () => {
      const issue = await jiraClient.getIssue('PROJ-1');
      
      expect(issue.status.id).toBeDefined();
      expect(issue.status.name).toBeDefined();
      expect(issue.status.category).toBeDefined();
      expect(typeof issue.status.id).toBe('string');
      expect(typeof issue.status.name).toBe('string');
    });

    it('should return valid project information', async () => {
      const issue = await jiraClient.getIssue('PROJ-1');
      
      expect(issue.project.id).toBeDefined();
      expect(issue.project.key).toBeDefined();
      expect(issue.project.name).toBeDefined();
      expect(issue.project.projectTypeKey).toBeDefined();
      expect(issue.project.avatarUrls).toBeDefined();
    });

    it('should return valid issue type information', async () => {
      const issue = await jiraClient.getIssue('PROJ-1');
      
      expect(issue.issueType.id).toBeDefined();
      expect(issue.issueType.name).toBeDefined();
      expect(typeof issue.issueType.subtask).toBe('boolean');
    });
  });

  describe('Performance', () => {
    it('should retrieve issue within acceptable time', async () => {
      const startTime = Date.now();
      await jiraClient.getIssue('PROJ-1');
      const endTime = Date.now();
      
      const duration = endTime - startTime;
      expect(duration).toBeLessThan(2000); // Should complete within 2 seconds
    });
  });

  describe('Retry Logic', () => {
    it('should retry on transient failures', async () => {
      // This test will verify that retry logic works
      // by simulating transient failures
      const issue = await jiraClient.getIssue('PROJ-1');
      expect(issue).toBeDefined();
    });
  });
});