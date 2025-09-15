// Mock JiraService for testing
class MockJiraService {
  constructor(config) {
    this.config = config;
    this.authenticated = false;
  }

  async authenticate() {
    this.authenticated = true;
    return true;
  }

  async searchIssues(params) {
    // Return mock data
    return {
      issues: [
        {
          id: '10001',
          key: 'TEST-1',
          summary: 'Test Issue 1',
          description: 'This is a test issue',
          status: 'In Progress',
          assignee: 'test@example.com',
          priority: 'High',
          labels: ['test', 'mock'],
          created: new Date('2024-01-01'),
          updated: new Date('2024-01-02'),
          project: 'TEST'
        }
      ],
      total: 1
    };
  }

  async getIssueDetails(issueKey) {
    return {
      id: '10001',
      key: issueKey,
      summary: 'Test Issue Details',
      description: 'Detailed test issue information',
      status: 'In Progress',
      assignee: 'test@example.com',
      priority: 'High',
      labels: ['test', 'mock'],
      created: new Date('2024-01-01'),
      updated: new Date('2024-01-02'),
      project: 'TEST'
    };
  }
}

module.exports = { JiraService: MockJiraService };
