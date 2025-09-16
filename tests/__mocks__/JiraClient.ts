import { JiraIssue } from '../../src/types/JiraIssue';
import { JiraSearchResult, JiraSearchOptions, JiraGetIssueOptions } from '../../src/types/JiraSearchResult';
import { 
  AuthenticationError, 
  NotFoundError, 
  ValidationError, 
  RateLimitError,
  NetworkError,
  JiraAPIError 
} from '../../src/errors/JiraErrors';

export class MockJiraClient {
  private shouldThrowError: string | null = null;
  private mockIssues: JiraIssue[] = [];
  private mockSearchResults: JiraSearchResult[] = [];

  constructor() {
    this.setupMockData();
  }

  private setupMockData() {
    // Mock issue data
    this.mockIssues = [
      {
        key: 'PROJ-123',
        summary: 'Test Issue 1',
        description: 'This is a test issue',
        status: {
          id: '1',
          name: 'To Do',
          category: {
            id: 2,
            key: 'new',
            colorName: 'blue-gray',
            name: 'To Do'
          }
        },
        reporter: {
          accountId: 'user1',
          displayName: 'Test User',
          emailAddress: 'test@example.com',
          avatarUrls: {
            '16x16': 'https://example.com/avatar16.png',
            '24x24': 'https://example.com/avatar24.png',
            '32x32': 'https://example.com/avatar32.png',
            '48x48': 'https://example.com/avatar48.png'
          },
          active: true
        },
        assignee: {
          accountId: 'user2',
          displayName: 'Assignee User',
          emailAddress: 'assignee@example.com',
          avatarUrls: {
            '16x16': 'https://example.com/avatar16.png',
            '24x24': 'https://example.com/avatar24.png',
            '32x32': 'https://example.com/avatar32.png',
            '48x48': 'https://example.com/avatar48.png'
          },
          active: true
        },
        priority: {
          id: '3',
          name: 'High',
          iconUrl: 'https://example.com/priority.png'
        },
        labels: ['bug', 'high-priority'],
        components: [
          {
            id: 'comp1',
            name: 'Frontend',
            description: 'Frontend component'
          }
        ],
        fixVersions: [
          {
            id: 'ver1',
            name: '1.0.0',
            description: 'First release',
            released: false
          }
        ],
        created: new Date('2024-01-01T00:00:00Z'),
        updated: new Date('2024-01-02T00:00:00Z'),
        issueType: {
          id: '10001',
          name: 'Story',
          description: 'A user story',
          subtask: false
        },
        project: {
          id: '10000',
          key: 'PROJ',
          name: 'Test Project',
          projectTypeKey: 'software',
          avatarUrls: {
            '16x16': 'https://example.com/project16.png',
            '24x24': 'https://example.com/project24.png',
            '32x32': 'https://example.com/project32.png',
            '48x48': 'https://example.com/project48.png'
          }
        }
      }
    ];

    // Mock search results
    this.mockSearchResults = [
      {
        issues: this.mockIssues,
        total: 1,
        startAt: 0,
        maxResults: 50
      }
    ];
  }

  // Method to simulate different error scenarios
  public simulateError(errorType: string) {
    this.shouldThrowError = errorType;
  }

  public reset() {
    this.shouldThrowError = null;
  }

  public async getIssue(issueKey: string, options?: JiraGetIssueOptions): Promise<JiraIssue> {
    // Always validate issue key format first
    if (!issueKey) {
      throw new ValidationError('Issue key is required');
    }
    if (!/^[A-Z]+-\d+$/.test(issueKey)) {
      throw new ValidationError('Invalid issue key format. Expected format: PROJ-123');
    }

    // Simulate validation errors
    if (this.shouldThrowError === 'ValidationError') {
      throw new ValidationError('Validation error simulated');
    }

    // Simulate authentication errors
    if (this.shouldThrowError === 'AuthenticationError') {
      throw new AuthenticationError('Authentication failed');
    }

    // Simulate not found errors
    if (this.shouldThrowError === 'NotFoundError' || issueKey === 'PROJ-999') {
      throw new NotFoundError('Resource not found');
    }

    // Simulate rate limit errors
    if (this.shouldThrowError === 'RateLimitError') {
      throw new RateLimitError('Rate limit exceeded');
    }

    // Simulate network errors
    if (this.shouldThrowError === 'NetworkError') {
      throw new NetworkError('Network error occurred');
    }

    // Simulate server errors
    if (this.shouldThrowError === 'JiraAPIError') {
      throw new JiraAPIError('Server error');
    }

    // Return mock data
    const issue = this.mockIssues.find(i => i.key === issueKey);
    if (!issue) {
      throw new NotFoundError('Resource not found');
    }

    return issue;
  }

  public async searchIssues(options: JiraSearchOptions): Promise<JiraSearchResult> {
    // Simulate validation errors
    if (this.shouldThrowError === 'ValidationError') {
      if (!options.jql || options.jql.trim() === '') {
        throw new ValidationError('JQL query is required');
      }
      if (options.maxResults && (options.maxResults < 1 || options.maxResults > 100)) {
        throw new ValidationError('maxResults must be between 1 and 100');
      }
      if (options.startAt && options.startAt < 0) {
        throw new ValidationError('startAt must be non-negative');
      }
    }

    // Always validate JQL even when not simulating ValidationError
    if (!options.jql || options.jql.trim() === '') {
      throw new ValidationError('JQL query is required');
    }
    if (options.maxResults && (options.maxResults < 1 || options.maxResults > 100)) {
      throw new ValidationError('maxResults must be between 1 and 100');
    }
    if (options.startAt && options.startAt < 0) {
      throw new ValidationError('startAt must be non-negative');
    }

    // Simulate authentication errors
    if (this.shouldThrowError === 'AuthenticationError') {
      throw new AuthenticationError('Authentication failed');
    }

    // Simulate rate limit errors
    if (this.shouldThrowError === 'RateLimitError') {
      throw new RateLimitError('Rate limit exceeded');
    }

    // Simulate network errors
    if (this.shouldThrowError === 'NetworkError') {
      throw new NetworkError('Network error occurred');
    }

    // Simulate server errors
    if (this.shouldThrowError === 'JiraAPIError') {
      throw new JiraAPIError('Server error');
    }

    // Return mock data with proper pagination
    const result = this.mockSearchResults[0]!;
    return {
      ...result,
      startAt: options.startAt || 0,
      maxResults: options.maxResults || 50,
      expand: options.expand?.join(',')
    };
  }
}
