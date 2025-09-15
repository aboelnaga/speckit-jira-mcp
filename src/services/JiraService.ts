import { JiraIssueModel } from '../models/JiraIssue.js';
import type { JiraConfig } from '../models/Config.js';

export interface JiraSearchParams {
  jql: string;
  maxResults: number;
  fields: string[];
}

export interface JiraSearchResult {
  issues: JiraIssueModel[];
  total: number;
}

export class JiraService {
  private config: JiraConfig;
  private isAuthenticated: boolean = false;

  constructor(config: JiraConfig) {
    this.config = config;
  }

  /**
   * Authenticates with Jira API
   */
  public async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest('/rest/api/3/myself', 'GET');
      this.isAuthenticated = response.status === 200;
      return this.isAuthenticated;
    } catch (error) {
      this.isAuthenticated = false;
      return false;
    }
  }

  /**
   * Searches for Jira issues using JQL
   */
  public async searchIssues(params: JiraSearchParams): Promise<JiraSearchResult> {
    if (!this.isAuthenticated) {
      throw new Error('Authentication failed');
    }

    const { jql, maxResults, fields } = params;

    // Validate JQL syntax
    if (!jql || typeof jql !== 'string' || jql.trim().length === 0) {
      throw new Error('Invalid JQL syntax');
    }

    // Validate maxResults
    if (!Number.isInteger(maxResults) || maxResults < 1 || maxResults > 100) {
      throw new Error('maxResults must be between 1 and 100');
    }

    // Validate fields
    if (!Array.isArray(fields) || fields.some(field => typeof field !== 'string')) {
      throw new Error('fields must be an array of strings');
    }

    try {
      const response = await this.makeRequest('/rest/api/3/search', 'POST', {
        jql,
        maxResults,
        fields,
        startAt: 0,
      });

      const issues = response.issues.map((issue: any) => JiraIssueModel.fromJiraAPI(issue));
      
      return {
        issues,
        total: response.total,
      };
    } catch (error) {
      if (error instanceof Error && error.message.includes('timeout')) {
        throw new Error('Request timeout');
      }
      if (error instanceof Error && error.message.includes('rate limit')) {
        throw new Error('Rate limit exceeded');
      }
      throw new Error('Jira API error');
    }
  }

  /**
   * Gets a specific Jira issue by key
   */
  public async getIssue(issueKey: string): Promise<JiraIssueModel> {
    if (!this.isAuthenticated) {
      throw new Error('Authentication failed');
    }

    if (!issueKey || typeof issueKey !== 'string') {
      throw new Error('Issue key must be a non-empty string');
    }

    try {
      const response = await this.makeRequest(`/rest/api/3/issue/${issueKey}`, 'GET');
      return JiraIssueModel.fromJiraAPI(response);
    } catch (error) {
      if (error instanceof Error && error.message.includes('404')) {
        throw new Error(`Issue ${issueKey} not found`);
      }
      throw new Error('Jira API error');
    }
  }

  /**
   * Makes an authenticated request to Jira API
   */
  private async makeRequest(endpoint: string, method: string, body?: any): Promise<any> {
    const url = `${this.config.baseUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.apiToken}`).toString('base64')}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    };

    const options: RequestInit = {
      method,
      headers,
      signal: AbortSignal.timeout(this.config.timeout),
    };

    if (body && method !== 'GET') {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication failed');
        }
        if (response.status === 429) {
          throw new Error('Rate limit exceeded');
        }
        if (response.status === 404) {
          throw new Error('404 Not Found');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'TimeoutError') {
          throw new Error('Request timeout');
        }
        if (error.message.includes('fetch')) {
          throw new Error('Network error');
        }
      }
      throw error;
    }
  }

  /**
   * Validates JQL syntax
   */
  public async validateJQL(jql: string): Promise<boolean> {
    try {
      await this.makeRequest('/rest/api/3/search', 'POST', {
        jql,
        maxResults: 0,
        fields: ['id'],
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Gets available fields for Jira issues
   */
  public async getFields(): Promise<any[]> {
    if (!this.isAuthenticated) {
      throw new Error('Authentication failed');
    }

    try {
      const response = await this.makeRequest('/rest/api/3/field', 'GET');
      return response;
    } catch (error) {
      throw new Error('Failed to fetch fields');
    }
  }

  /**
   * Gets projects accessible to the user
   */
  public async getProjects(): Promise<any[]> {
    if (!this.isAuthenticated) {
      throw new Error('Authentication failed');
    }

    try {
      const response = await this.makeRequest('/rest/api/3/project', 'GET');
      return response;
    } catch (error) {
      throw new Error('Failed to fetch projects');
    }
  }
}
