import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { JiraCredentials, JiraRequest, JiraResponse } from './types/JiraConfig';
import { JiraIssue, JiraStatus, JiraUser, JiraPriority, JiraComponent, JiraVersion, JiraIssueType, JiraProject } from './types/JiraIssue';
import { JiraSearchResult, JiraSearchOptions, JiraGetIssueOptions } from './types/JiraSearchResult';
import { 
  JiraError,
  AuthenticationError, 
  NotFoundError, 
  ValidationError, 
  RateLimitError,
  NetworkError,
  JiraAPIError 
} from './errors/JiraErrors';
import { withRetry, RetryOptions } from './utils/retry';

export class JiraClient {
  private axiosInstance: AxiosInstance;
  private credentials: JiraCredentials;
  private retryOptions: RetryOptions;

  constructor(credentials: JiraCredentials) {
    this.credentials = credentials;
    this.retryOptions = {
      maxRetries: credentials.maxRetries || 3,
      baseDelay: 1000,
      maxDelay: 10000,
      jitter: 0.25,
    };

    this.axiosInstance = axios.create({
      baseURL: this.buildBaseUrl(credentials.baseUrl),
      timeout: credentials.timeout || 10000,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': this.buildAuthHeader(credentials.username, credentials.apiToken),
      },
    });

    this.setupInterceptors();
  }

  private buildBaseUrl(baseUrl: string): string {
    // Ensure the URL ends with /rest/api/3
    const cleanUrl = baseUrl.replace(/\/$/, '');
    return `${cleanUrl}/rest/api/3`;
  }

  private buildAuthHeader(username: string, apiToken: string): string {
    const credentials = Buffer.from(`${username}:${apiToken}`).toString('base64');
    return `Basic ${credentials}`;
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
        return config;
      },
      (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => {
        console.log(`Received ${response.status} response from ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('Response error:', error);
        return Promise.reject(this.handleError(error));
      }
    );
  }

  private handleError(error: any): JiraError {
    const request: JiraRequest = {
      method: error.config?.method || 'UNKNOWN',
      url: error.config?.url || 'UNKNOWN',
      headers: error.config?.headers || {},
      data: error.config?.data,
    };

    const response: JiraResponse = {
      status: error.response?.status || 0,
      statusText: error.response?.statusText || 'Unknown',
      headers: error.response?.headers || {},
      data: error.response?.data,
    };

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new NetworkError('Request timeout', request, response);
    }

    if (error.code === 'ECONNRESET' || error.code === 'ENOTFOUND') {
      return new NetworkError('Network connection error', request, response);
    }

    if (error.response) {
      switch (error.response.status) {
        case 401:
          return new AuthenticationError('Authentication failed', request, response);
        case 404:
          return new NotFoundError('Resource not found', request, response);
        case 400:
          return new ValidationError('Bad request', request, response);
        case 429:
          return new RateLimitError('Rate limit exceeded', request, response);
        case 500:
        case 502:
        case 503:
        case 504:
          return new JiraAPIError('Server error', request, response);
        default:
          return new JiraAPIError(`HTTP ${error.response.status} error`, request, response);
      }
    }

    return new NetworkError('Unknown network error', request, response);
  }

  private validateIssueKey(issueKey: string): void {
    if (!issueKey) {
      throw new ValidationError('Issue key is required');
    }
    if (!/^[A-Z]+-\d+$/.test(issueKey)) {
      throw new ValidationError('Invalid issue key format. Expected format: PROJ-123');
    }
  }

  private validateJql(jql: string): void {
    if (!jql || jql.trim() === '') {
      throw new ValidationError('JQL query is required');
    }
  }

  private validateSearchOptions(options: JiraSearchOptions): void {
    if (options.startAt !== undefined && options.startAt < 0) {
      throw new ValidationError('startAt must be non-negative');
    }
    if (options.maxResults !== undefined) {
      if (options.maxResults < 1 || options.maxResults > 100) {
        throw new ValidationError('maxResults must be between 1 and 100');
      }
    }
  }

  private buildQueryParams(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          searchParams.append(key, value.join(','));
        } else {
          searchParams.append(key, String(value));
        }
      }
    });
    return searchParams.toString();
  }

  private transformIssue(issueData: any): JiraIssue {
    return {
      key: issueData.key,
      summary: issueData.fields.summary,
      description: issueData.fields.description,
      status: this.transformStatus(issueData.fields.status),
      assignee: issueData.fields.assignee ? this.transformUser(issueData.fields.assignee) : undefined,
      reporter: this.transformUser(issueData.fields.reporter),
      priority: issueData.fields.priority ? this.transformPriority(issueData.fields.priority) : undefined,
      labels: issueData.fields.labels || [],
      components: (issueData.fields.components || []).map((c: any) => this.transformComponent(c)),
      fixVersions: (issueData.fields.fixVersions || []).map((v: any) => this.transformVersion(v)),
      created: new Date(issueData.fields.created),
      updated: new Date(issueData.fields.updated),
      issueType: this.transformIssueType(issueData.fields.issuetype),
      project: this.transformProject(issueData.fields.project),
    };
  }

  private transformStatus(statusData: any): JiraStatus {
    return {
      id: statusData.id,
      name: statusData.name,
      description: statusData.description,
      category: {
        id: statusData.statusCategory.id,
        key: statusData.statusCategory.key,
        colorName: statusData.statusCategory.colorName,
        name: statusData.statusCategory.name,
      },
    };
  }

  private transformUser(userData: any): JiraUser {
    return {
      accountId: userData.accountId,
      displayName: userData.displayName,
      emailAddress: userData.emailAddress,
      avatarUrls: {
        '16x16': userData.avatarUrls['16x16'],
        '24x24': userData.avatarUrls['24x24'],
        '32x32': userData.avatarUrls['32x32'],
        '48x48': userData.avatarUrls['48x48'],
      },
      active: userData.active,
    };
  }

  private transformPriority(priorityData: any): JiraPriority {
    return {
      id: priorityData.id,
      name: priorityData.name,
      iconUrl: priorityData.iconUrl,
    };
  }

  private transformComponent(componentData: any): JiraComponent {
    return {
      id: componentData.id,
      name: componentData.name,
      description: componentData.description,
    };
  }

  private transformVersion(versionData: any): JiraVersion {
    return {
      id: versionData.id,
      name: versionData.name,
      description: versionData.description,
      released: versionData.released,
      releaseDate: versionData.releaseDate ? new Date(versionData.releaseDate) : undefined,
    };
  }

  private transformIssueType(issueTypeData: any): JiraIssueType {
    return {
      id: issueTypeData.id,
      name: issueTypeData.name,
      description: issueTypeData.description,
      iconUrl: issueTypeData.iconUrl,
      subtask: issueTypeData.subtask,
    };
  }

  private transformProject(projectData: any): JiraProject {
    return {
      id: projectData.id,
      key: projectData.key,
      name: projectData.name,
      projectTypeKey: projectData.projectTypeKey,
      avatarUrls: {
        '16x16': projectData.avatarUrls['16x16'],
        '24x24': projectData.avatarUrls['24x24'],
        '32x32': projectData.avatarUrls['32x32'],
        '48x48': projectData.avatarUrls['48x48'],
      },
    };
  }

  public async getIssue(issueKey: string, options?: JiraGetIssueOptions): Promise<JiraIssue> {
    this.validateIssueKey(issueKey);

    const params: Record<string, any> = {};
    if (options?.fields) {
      params.fields = options.fields.join(',');
    }
    if (options?.expand) {
      params.expand = options.expand.join(',');
    }

    const queryString = this.buildQueryParams(params);
    const url = `/issue/${issueKey}${queryString ? `?${queryString}` : ''}`;

    return withRetry(async () => {
      const response = await this.axiosInstance.get(url);
      return this.transformIssue(response.data);
    }, this.retryOptions);
  }

  public async searchIssues(options: JiraSearchOptions): Promise<JiraSearchResult> {
    this.validateJql(options.jql);
    this.validateSearchOptions(options);

    const params: Record<string, any> = {
      jql: options.jql,
      startAt: options.startAt || 0,
      maxResults: options.maxResults || 50,
    };

    if (options.fields) {
      params.fields = options.fields.join(',');
    }
    if (options.expand) {
      params.expand = options.expand.join(',');
    }

    const queryString = this.buildQueryParams(params);
    const url = `/search?${queryString}`;

    return withRetry(async () => {
      const response = await this.axiosInstance.get(url);
      return {
        issues: response.data.issues.map((issue: any) => this.transformIssue(issue)),
        total: response.data.total,
        startAt: response.data.startAt,
        maxResults: response.data.maxResults,
        expand: response.data.expand,
      };
    }, this.retryOptions);
  }
}