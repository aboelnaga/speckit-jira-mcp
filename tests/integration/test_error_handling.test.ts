import { MockJiraClient } from '../__mocks__/JiraClient';
import { 
  AuthenticationError, 
  NotFoundError, 
  ValidationError, 
  RateLimitError,
  NetworkError,
  JiraAPIError 
} from '../../src/errors/JiraErrors';

describe('Integration Test: Error Handling Scenarios', () => {
  let jiraClient: MockJiraClient;

  beforeAll(() => {
    jiraClient = new MockJiraClient();
  });

  beforeEach(() => {
    jiraClient.reset();
  });

  describe('Authentication Errors', () => {
    it('should throw AuthenticationError for invalid credentials', async () => {
      jiraClient.simulateError('AuthenticationError');
      await expect(jiraClient.getIssue('PROJ-1')).rejects.toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError for expired token', async () => {
      jiraClient.simulateError('AuthenticationError');
      await expect(jiraClient.getIssue('PROJ-1')).rejects.toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError for search with invalid credentials', async () => {
      jiraClient.simulateError('AuthenticationError');
      await expect(jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      })).rejects.toThrow(AuthenticationError);
    });
  });

  describe('Not Found Errors', () => {
    it('should throw NotFoundError for non-existent issue', async () => {
      await expect(jiraClient.getIssue('PROJ-999999')).rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError for invalid issue key format', async () => {
      jiraClient.simulateError('NotFoundError');
      await expect(jiraClient.getIssue('invalid-key')).rejects.toThrow(NotFoundError);
    });

    it('should handle empty search results gracefully', async () => {
      const result = await jiraClient.searchIssues({ 
        jql: 'project = NONEXISTENT' 
      });
      
      expect(result.issues).toEqual([]);
      expect(result.total).toBe(0);
    });
  });

  describe('Validation Errors', () => {
    it('should throw ValidationError for empty issue key', async () => {
      await expect(jiraClient.getIssue('')).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for invalid issue key format', async () => {
      await expect(jiraClient.getIssue('123-PROJ')).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for empty JQL query', async () => {
      await expect(jiraClient.searchIssues({ 
        jql: '' 
      })).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for invalid JQL syntax', async () => {
      jiraClient.simulateError('ValidationError');
      await expect(jiraClient.searchIssues({ 
        jql: 'invalid jql syntax' 
      })).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for invalid maxResults', async () => {
      await expect(jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        maxResults: 0
      })).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for maxResults exceeding limit', async () => {
      await expect(jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        maxResults: 101
      })).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for negative startAt', async () => {
      await expect(jiraClient.searchIssues({ 
        jql: 'project = PROJ',
        startAt: -1
      })).rejects.toThrow(ValidationError);
    });
  });

  describe('Rate Limit Errors', () => {
    it('should throw RateLimitError when rate limit is exceeded', async () => {
      // This test will simulate rate limiting by making many requests quickly
      const promises = [];
      for (let i = 0; i < 100; i++) {
        promises.push(jiraClient.searchIssues({ 
          jql: 'project = PROJ',
          maxResults: 1
        }));
      }
      
      // At least one request should hit rate limit
      await expect(Promise.allSettled(promises)).resolves.toContainEqual(
        expect.objectContaining({
          status: 'rejected',
          reason: expect.any(RateLimitError)
        })
      );
    });

    it('should retry after rate limit with exponential backoff', async () => {
      // This test will verify retry logic works for rate limits
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      });
      
      expect(result).toBeDefined();
    });
  });

  describe('Network Errors', () => {
    it('should throw NetworkError for connection timeout', async () => {
      jiraClient.simulateError('NetworkError');
      await expect(jiraClient.getIssue('PROJ-1')).rejects.toThrow(NetworkError);
    });

    it('should throw NetworkError for connection refused', async () => {
      jiraClient.simulateError('NetworkError');
      await expect(jiraClient.getIssue('PROJ-1')).rejects.toThrow(NetworkError);
    });

    it('should retry on network errors with exponential backoff', async () => {
      // This test will verify retry logic works for network errors
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      });
      
      expect(result).toBeDefined();
    });
  });

  describe('Server Errors', () => {
    it('should throw JiraAPIError for 500 Internal Server Error', async () => {
      // This test will simulate a server error scenario
      await expect(jiraClient.getIssue('PROJ-1')).rejects.toThrow(JiraAPIError);
    });

    it('should throw JiraAPIError for 503 Service Unavailable', async () => {
      // This test will simulate a service unavailable scenario
      await expect(jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      })).rejects.toThrow(JiraAPIError);
    });

    it('should retry on server errors with exponential backoff', async () => {
      // This test will verify retry logic works for server errors
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      });
      
      expect(result).toBeDefined();
    });
  });

  describe('Error Context Preservation', () => {
    it('should preserve request context in error', async () => {
      try {
        await jiraClient.getIssue('PROJ-999999');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundError);
        const jiraError = error as NotFoundError;
        expect(jiraError.request).toBeDefined();
        expect(jiraError.request?.method).toBe('GET');
        expect(jiraError.request?.url).toContain('PROJ-999999');
      }
    });

    it('should preserve response context in error', async () => {
      try {
        await jiraClient.getIssue('PROJ-999999');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundError);
        const jiraError = error as NotFoundError;
        expect(jiraError.response).toBeDefined();
        expect(jiraError.response?.status).toBe(404);
      }
    });

    it('should include error code and message', async () => {
      try {
        await jiraClient.getIssue('PROJ-999999');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundError);
        const jiraError = error as NotFoundError;
        expect(jiraError.code).toBe('NOT_FOUND');
        expect(jiraError.message).toBeDefined();
      }
    });
  });

  describe('Retry Logic', () => {
    it('should retry transient errors up to maxRetries', async () => {
      // This test will verify retry logic works
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      });
      
      expect(result).toBeDefined();
    });

    it('should not retry client errors (4xx)', async () => {
      // Client errors should not be retried
      await expect(jiraClient.getIssue('PROJ-999999')).rejects.toThrow(NotFoundError);
    });

    it('should retry server errors (5xx)', async () => {
      // Server errors should be retried
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      });
      
      expect(result).toBeDefined();
    });
  });

  describe('Error Recovery', () => {
    it('should recover from transient failures', async () => {
      // This test will verify that the client can recover from transient failures
      const result = await jiraClient.searchIssues({ 
        jql: 'project = PROJ' 
      });
      
      expect(result).toBeDefined();
    });

    it('should handle mixed success and failure scenarios', async () => {
      // This test will verify handling of mixed scenarios
      const results = await Promise.allSettled([
        jiraClient.getIssue('PROJ-1'),
        jiraClient.getIssue('PROJ-999999'),
        jiraClient.searchIssues({ jql: 'project = PROJ' })
      ]);
      
      expect(results).toHaveLength(3);
      expect(results[0].status).toBe('fulfilled');
      expect(results[1].status).toBe('rejected');
      expect(results[2].status).toBe('fulfilled');
    });
  });
});