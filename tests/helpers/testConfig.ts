import type { JiraConfig, ConfluenceConfig } from '../../src/models/Config.js';

export const mockJiraConfig: JiraConfig = {
  baseUrl: 'https://test.atlassian.net',
  username: 'test@example.com',
  apiToken: 'test-token',
  timeout: 30000,
  retries: 3,
};

export const mockConfluenceConfig: ConfluenceConfig = {
  baseUrl: 'https://test.atlassian.net',
  username: 'test@example.com',
  apiToken: 'test-token',
  timeout: 30000,
  retries: 3,
};

export const mockServerConfig = {
  jira: mockJiraConfig,
  confluence: mockConfluenceConfig,
  logging: {
    level: 'error',
    format: 'json',
  },
  server: {
    port: 3000,
    host: 'localhost',
  },
  validate() {
    // Mock validation - always passes
    return true;
  },
};
