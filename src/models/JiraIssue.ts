export interface JiraIssue {
  id: string;
  key: string;
  title: string;
  description: string;
  status: string;
  assignee: string | null;
  priority: string;
  labels: string[];
  created: Date;
  updated: Date;
  url: string;
  project: string;
}

export class JiraIssueModel implements JiraIssue {
  public id: string;
  public key: string;
  public title: string;
  public description: string;
  public status: string;
  public assignee: string | null;
  public priority: string;
  public labels: string[];
  public created: Date;
  public updated: Date;
  public url: string;
  public project: string;

  constructor(data: Partial<JiraIssue> = {}) {
    this.id = data.id || '';
    this.key = data.key || '';
    this.title = data.title || '';
    this.description = data.description || '';
    this.status = data.status || '';
    this.assignee = data.assignee || null;
    this.priority = data.priority || '';
    this.labels = data.labels || [];
    this.created = data.created || new Date();
    this.updated = data.updated || new Date();
    this.url = data.url || '';
    this.project = data.project || '';
  }

  /**
   * Validates the JiraIssue data
   */
  public validate(): void {
    // ID and key must be non-empty strings
    if (!this.id || typeof this.id !== 'string' || this.id.trim().length === 0) {
      throw new Error('id must be a non-empty string');
    }

    if (!this.key || typeof this.key !== 'string' || this.key.trim().length === 0) {
      throw new Error('key must be a non-empty string');
    }

    // Title must be non-empty string
    if (!this.title || typeof this.title !== 'string' || this.title.trim().length === 0) {
      throw new Error('title must be a non-empty string');
    }

    // Created and updated must be valid dates
    if (!(this.created instanceof Date) || isNaN(this.created.getTime())) {
      throw new Error('created must be a valid date');
    }

    if (!(this.updated instanceof Date) || isNaN(this.updated.getTime())) {
      throw new Error('updated must be a valid date');
    }

    // URL must be valid URL format
    try {
      new URL(this.url);
    } catch {
      throw new Error('url must be a valid URL format');
    }

    // Labels must be array of strings
    if (!Array.isArray(this.labels)) {
      throw new Error('labels must be an array');
    }

    this.labels.forEach((label, index) => {
      if (typeof label !== 'string') {
        throw new Error(`label at index ${index} must be a string`);
      }
    });

    // Assignee must be string or null
    if (this.assignee !== null && typeof this.assignee !== 'string') {
      throw new Error('assignee must be a string or null');
    }

    // Priority must be string
    if (typeof this.priority !== 'string') {
      throw new Error('priority must be a string');
    }

    // Status must be string
    if (typeof this.status !== 'string') {
      throw new Error('status must be a string');
    }

    // Description must be string
    if (typeof this.description !== 'string') {
      throw new Error('description must be a string');
    }

    // Project must be string
    if (typeof this.project !== 'string') {
      throw new Error('project must be a string');
    }
  }

  /**
   * Converts to plain object for JSON serialization
   */
  public toJSON(): JiraIssue {
    return {
      id: this.id,
      key: this.key,
      title: this.title,
      description: this.description,
      status: this.status,
      assignee: this.assignee,
      priority: this.priority,
      labels: this.labels,
      created: this.created,
      updated: this.updated,
      url: this.url,
      project: this.project,
    };
  }

  /**
   * Creates JiraIssue from JSON data
   */
  public static fromJSON(data: any): JiraIssueModel {
    const issue = new JiraIssueModel();
    
    issue.id = data.id || '';
    issue.key = data.key || '';
    issue.title = data.title || '';
    issue.description = data.description || '';
    issue.status = data.status || '';
    issue.assignee = data.assignee || null;
    issue.priority = data.priority || '';
    issue.labels = data.labels || [];
    issue.created = new Date(data.created || new Date());
    issue.updated = new Date(data.updated || new Date());
    issue.url = data.url || '';
    issue.project = data.project || '';

    return issue;
  }

  /**
   * Creates JiraIssue from Jira API response
   */
  public static fromJiraAPI(data: any): JiraIssueModel {
    const issue = new JiraIssueModel();
    
    issue.id = data.id || '';
    issue.key = data.key || '';
    issue.title = data.fields?.summary || '';
    issue.description = data.fields?.description || '';
    issue.status = data.fields?.status?.name || '';
    issue.assignee = data.fields?.assignee?.displayName || null;
    issue.priority = data.fields?.priority?.name || '';
    issue.labels = data.fields?.labels || [];
    issue.created = new Date(data.fields?.created || new Date());
    issue.updated = new Date(data.fields?.updated || new Date());
    issue.url = data.self || '';
    issue.project = data.fields?.project?.key || '';

    return issue;
  }
}
