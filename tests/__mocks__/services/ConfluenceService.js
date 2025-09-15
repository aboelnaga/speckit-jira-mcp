// Mock ConfluenceService for testing
class MockConfluenceService {
  constructor(config) {
    this.config = config;
    this.authenticated = false;
  }

  async authenticate() {
    this.authenticated = true;
    return true;
  }

  async searchPages(params) {
    // Return mock data
    return {
      pages: [
        {
          id: '123456',
          title: 'Test Page 1',
          content: 'This is test page content',
          space: 'TEST',
          url: 'https://test.atlassian.net/wiki/spaces/TEST/pages/123456',
          created: new Date('2024-01-01'),
          updated: new Date('2024-01-02'),
          author: 'test@example.com'
        }
      ],
      total: 1
    };
  }

  async getPageContent(pageId) {
    return {
      id: pageId,
      title: 'Test Page Content',
      content: 'Detailed test page content',
      space: 'TEST',
      url: `https://test.atlassian.net/wiki/spaces/TEST/pages/${pageId}`,
      created: new Date('2024-01-01'),
      updated: new Date('2024-01-02'),
      author: 'test@example.com'
    };
  }
}

module.exports = { ConfluenceService: MockConfluenceService };
