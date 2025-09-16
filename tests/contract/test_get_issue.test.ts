import { MockJiraClient } from '../__mocks__/JiraClient';
import { ValidationError, AuthenticationError, NotFoundError, RateLimitError, JiraAPIError } from '../../src/errors/JiraErrors';

describe('Contract Test: GET /issue/{issueKey}', () => {
  let jiraClient: MockJiraClient;

  beforeEach(() => {
    jiraClient = new MockJiraClient();
    jiraClient.reset();
  });

  describe('Request Schema Validation', () => {
    it('should validate issue key format', async () => {
      // Test valid issue key
      await expect(jiraClient.getIssue('PROJ-123')).resolves.toBeDefined();
      
      // Test invalid issue key formats
      await expect(jiraClient.getIssue('invalid-key')).rejects.toThrow(ValidationError);
      await expect(jiraClient.getIssue('123-PROJ')).rejects.toThrow(ValidationError);
      await expect(jiraClient.getIssue('')).rejects.toThrow(ValidationError);
    });

    it('should validate optional parameters', async () => {
      // Test with fields parameter
      await expect(jiraClient.getIssue('PROJ-123', { fields: ['key', 'summary'] })).resolves.toBeDefined();
      
      // Test with expand parameter
      await expect(jiraClient.getIssue('PROJ-123', { expand: ['changelog'] })).resolves.toBeDefined();
      
      // Test with both parameters
      await expect(jiraClient.getIssue('PROJ-123', { 
        fields: ['key', 'summary', 'status'], 
        expand: ['changelog', 'renderedFields'] 
      })).resolves.toBeDefined();
    });
  });

  describe('Response Schema Validation', () => {
    it('should return JiraIssue with required fields', async () => {
      const issue = await jiraClient.getIssue('PROJ-123');
      
      // Required fields
      expect(issue).toHaveProperty('key');
      expect(issue).toHaveProperty('summary');
      expect(issue).toHaveProperty('status');
      expect(issue).toHaveProperty('reporter');
      expect(issue).toHaveProperty('created');
      expect(issue).toHaveProperty('updated');
      expect(issue).toHaveProperty('issueType');
      expect(issue).toHaveProperty('project');
      
      // Field types
      expect(typeof issue.key).toBe('string');
      expect(typeof issue.summary).toBe('string');
      expect(typeof issue.created).toBe('object'); // Date object
      expect(typeof issue.updated).toBe('object'); // Date object
      expect(Array.isArray(issue.labels)).toBe(true);
      expect(Array.isArray(issue.components)).toBe(true);
      expect(Array.isArray(issue.fixVersions)).toBe(true);
    });

    it('should return JiraIssue with optional fields', async () => {
      const issue = await jiraClient.getIssue('PROJ-123');
      
      // Optional fields may be undefined
      expect(issue.description).toBeDefined();
      expect(issue.assignee).toBeDefined();
      expect(issue.priority).toBeDefined();
    });

    it('should validate issue key pattern', async () => {
      const issue = await jiraClient.getIssue('PROJ-123');
      expect(issue.key).toMatch(/^[A-Z]+-\d+$/);
    });

    it('should validate status object structure', async () => {
      const issue = await jiraClient.getIssue('PROJ-123');
      
      expect(issue.status).toHaveProperty('id');
      expect(issue.status).toHaveProperty('name');
      expect(issue.status).toHaveProperty('category');
      expect(typeof issue.status.id).toBe('string');
      expect(typeof issue.status.name).toBe('string');
    });

    it('should validate project object structure', async () => {
      const issue = await jiraClient.getIssue('PROJ-123');
      
      expect(issue.project).toHaveProperty('id');
      expect(issue.project).toHaveProperty('key');
      expect(issue.project).toHaveProperty('name');
      expect(issue.project).toHaveProperty('projectTypeKey');
      expect(issue.project).toHaveProperty('avatarUrls');
      expect(typeof issue.project.id).toBe('string');
      expect(typeof issue.project.key).toBe('string');
      expect(typeof issue.project.name).toBe('string');
    });
  });

  describe('Error Response Validation', () => {
    it('should handle 400 Bad Request', async () => {
      jiraClient.simulateError('ValidationError');
      await expect(jiraClient.getIssue('invalid-key')).rejects.toThrow(ValidationError);
    });

    it('should handle 401 Authentication Error', async () => {
      jiraClient.simulateError('AuthenticationError');
      await expect(jiraClient.getIssue('PROJ-123')).rejects.toThrow(AuthenticationError);
    });

    it('should handle 404 Not Found', async () => {
      await expect(jiraClient.getIssue('PROJ-999')).rejects.toThrow(NotFoundError);
    });

    it('should handle 429 Rate Limit', async () => {
      jiraClient.simulateError('RateLimitError');
      await expect(jiraClient.getIssue('PROJ-123')).rejects.toThrow(RateLimitError);
    });

    it('should handle 500 Server Error', async () => {
      jiraClient.simulateError('JiraAPIError');
      await expect(jiraClient.getIssue('PROJ-123')).rejects.toThrow(JiraAPIError);
    });
  });

  describe('HTTP Method and Headers', () => {
    it('should use GET method', async () => {
      // This test will verify the HTTP method used
      await jiraClient.getIssue('PROJ-123');
      // Implementation will check that GET is used
    });

    it('should include proper headers', async () => {
      // This test will verify headers
      await jiraClient.getIssue('PROJ-123');
      // Implementation will check headers: Accept, Content-Type, Authorization
    });
  });
});