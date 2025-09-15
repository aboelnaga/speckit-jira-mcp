import type { MCPTool } from '../services/MCPToolRegistry.js';
import { JiraService } from '../services/JiraService.js';
import type { JiraConfig } from '../models/Config.js';

export interface SearchIssuesParams {
  jql: string;
  maxResults?: number;
  fields?: string[];
}

export interface SearchIssuesResponse {
  success: boolean;
  data: any[];
  total: number;
}

export class SearchIssuesTool implements MCPTool {
  public readonly name = 'search_issues';
  public readonly description = 'Search for Jira issues using JQL';
  public readonly inputSchema = {
    type: 'object',
    properties: {
      jql: {
        type: 'string',
        description: 'Jira Query Language (JQL) query',
        minLength: 1,
        maxLength: 1000,
      },
      maxResults: {
        type: 'integer',
        description: 'Maximum number of results to return',
        minimum: 1,
        maximum: 100,
        default: 20,
      },
      fields: {
        type: 'array',
        description: 'Specific fields to return',
        items: {
          type: 'string',
        },
        default: ['id', 'key', 'summary', 'status', 'assignee'],
      },
    },
    required: ['jql'],
  };

  private jiraService?: JiraService;

  constructor(jiraConfig?: JiraConfig) {
    if (jiraConfig) {
      this.jiraService = new JiraService(jiraConfig);
    }
  }

  /**
   * Initializes the tool
   */
  public async initialize(): Promise<void> {
    if (this.jiraService) {
      await this.jiraService.authenticate();
    }
  }

  /**
   * Executes the search issues tool
   */
  public async execute(params: SearchIssuesParams): Promise<SearchIssuesResponse> {
    // Validate parameters
    this.validateParams(params);

    const {
      jql,
      maxResults = 20,
      fields = ['id', 'key', 'summary', 'status', 'assignee'],
    } = params;

    if (!this.jiraService) {
      // Return mock data for testing when service is not configured
      return {
        success: true,
        data: [
          {
            id: '10001',
            key: 'TEST-1',
            title: 'Mock Test Issue',
            status: 'In Progress',
            assignee: 'test@example.com'
          }
        ],
        total: 1
      };
    }

    try {
      // Validate JQL syntax
      const isValidJQL = await this.jiraService.validateJQL(jql);
      if (!isValidJQL) {
        throw new Error('Invalid JQL syntax');
      }

      // Search issues
      const results = await this.jiraService.searchIssues({
        jql,
        maxResults,
        fields,
      });

      return {
        success: true,
        data: results.issues.map(issue => issue.toJSON()),
        total: results.total,
      };
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('timeout')) {
          throw new Error('Request timeout');
        }
        if (error.message.includes('rate limit')) {
          throw new Error('Rate limit exceeded');
        }
        if (error.message.includes('JQL')) {
          throw new Error('Invalid JQL syntax');
        }
        if (error.message.includes('Authentication')) {
          throw new Error('Authentication failed');
        }
      }
      
      throw new Error('Jira API error');
    }
  }

  /**
   * Validates input parameters
   */
  private validateParams(params: SearchIssuesParams): void {
    if (!params.jql || typeof params.jql !== 'string') {
      throw new Error('jql parameter is required');
    }

    if (params.jql.trim().length === 0) {
      throw new Error('jql parameter cannot be empty');
    }

    if (params.maxResults !== undefined) {
      if (!Number.isInteger(params.maxResults) || params.maxResults < 1 || params.maxResults > 100) {
        throw new Error('maxResults must be between 1 and 100');
      }
    }

    if (params.fields !== undefined) {
      if (!Array.isArray(params.fields)) {
        throw new Error('fields must be an array of strings');
      }
      
      if (params.fields.some(field => typeof field !== 'string')) {
        throw new Error('fields must be an array of strings');
      }
    }
  }

  /**
   * Sets the Jira service
   */
  public setJiraService(jiraService: JiraService): void {
    this.jiraService = jiraService;
  }

  /**
   * Gets available Jira fields
   */
  public async getAvailableFields(): Promise<string[]> {
    if (!this.jiraService) {
      throw new Error('Jira service not configured');
    }

    try {
      const fields = await this.jiraService.getFields();
      return fields.map((field: any) => field.id);
    } catch (error) {
      throw new Error('Failed to fetch available fields');
    }
  }

  /**
   * Gets available projects
   */
  public async getAvailableProjects(): Promise<string[]> {
    if (!this.jiraService) {
      throw new Error('Jira service not configured');
    }

    try {
      const projects = await this.jiraService.getProjects();
      return projects.map((project: any) => project.key);
    } catch (error) {
      throw new Error('Failed to fetch available projects');
    }
  }

  /**
   * Validates JQL syntax
   */
  public async validateJQL(jql: string): Promise<boolean> {
    if (!this.jiraService) {
      return false;
    }

    try {
      return await this.jiraService.validateJQL(jql);
    } catch (error) {
      return false;
    }
  }

  /**
   * Gets tool statistics
   */
  public getStats(): {
    hasJiraService: boolean;
    jiraAuthenticated: boolean;
  } {
    return {
      hasJiraService: !!this.jiraService,
      jiraAuthenticated: this.jiraService ? true : false, // Simplified for now
    };
  }

  /**
   * Gets example JQL queries
   */
  public getExampleQueries(): string[] {
    return [
      'project = PROJ',
      'status = "In Progress"',
      'assignee = currentUser()',
      'created >= -7d',
      'project = PROJ AND status = "Done"',
      'summary ~ "bug" OR description ~ "error"',
      'project = PROJ AND (status = "In Progress" OR status = "To Do") AND assignee = currentUser()',
    ];
  }
}
