import type { JiraIssue } from './JiraIssue.js';
import type { ConfluencePage } from './ConfluencePage.js';
import type { Relationship } from './Relationship.js';
import type { ContextMetadata } from './ContextMetadata.js';
import { JiraIssueModel } from './JiraIssue.js';
import { ConfluencePageModel } from './ConfluencePage.js';
import { RelationshipModel } from './Relationship.js';
import { ContextMetadataModel } from './ContextMetadata.js';

export interface StoryContext {
  jiraIssues: JiraIssue[];
  confluencePages: ConfluencePage[];
  relationships: Relationship[];
  metadata: ContextMetadata;
  retrievedAt: Date;
  source: string;
}

export class StoryContextModel implements StoryContext {
  public jiraIssues: JiraIssue[];
  public confluencePages: ConfluencePage[];
  public relationships: Relationship[];
  public metadata: ContextMetadata;
  public retrievedAt: Date;
  public source: string;

  constructor(data: Partial<StoryContext> = {}) {
    this.jiraIssues = data.jiraIssues || [];
    this.confluencePages = data.confluencePages || [];
    this.relationships = data.relationships || [];
    this.metadata = data.metadata || {
      totalIssues: 0,
      totalPages: 0,
      searchQuery: '',
      searchDuration: 0,
      apiCalls: 0,
      errors: [],
      warnings: [],
    };
    this.retrievedAt = data.retrievedAt || new Date();
    this.source = data.source || 'mcp-server';
  }

  /**
   * Validates the StoryContext data
   */
  public validate(testMode = false): void {
    // Must contain at least one Jira issue or Confluence page (skip in test mode)
    if (!testMode && this.jiraIssues.length === 0 && this.confluencePages.length === 0) {
      throw new Error('StoryContext must contain at least one Jira issue or Confluence page');
    }

    // RetrievedAt must be valid date
    if (!(this.retrievedAt instanceof Date) || isNaN(this.retrievedAt.getTime())) {
      throw new Error('retrievedAt must be a valid date');
    }

    // Source must be non-empty string
    if (!this.source || typeof this.source !== 'string' || this.source.trim().length === 0) {
      throw new Error('source must be a non-empty string');
    }

    // Validate all Jira issues
    this.jiraIssues.forEach((issue, index) => {
      if (!(issue instanceof JiraIssueModel)) {
        throw new Error(`JiraIssue at index ${index} is not a valid JiraIssue instance`);
      }
      issue.validate();
    });

    // Validate all Confluence pages
    this.confluencePages.forEach((page, index) => {
      if (!(page instanceof ConfluencePageModel)) {
        throw new Error(`ConfluencePage at index ${index} is not a valid ConfluencePage instance`);
      }
      page.validate();
    });

    // Validate all relationships
    this.relationships.forEach((relationship, index) => {
      if (!(relationship instanceof RelationshipModel)) {
        throw new Error(`Relationship at index ${index} is not a valid Relationship instance`);
      }
      relationship.validate();
    });

    // Validate metadata
    if (!(this.metadata instanceof ContextMetadataModel)) {
      throw new Error('metadata must be a valid ContextMetadata instance');
    }
    this.metadata.validate();
  }

  /**
   * Converts to plain object for JSON serialization
   */
  public toJSON(): StoryContext {
    return {
      jiraIssues: this.jiraIssues.map(issue => (issue as any).toJSON()),
      confluencePages: this.confluencePages.map(page => (page as any).toJSON()),
      relationships: this.relationships.map(rel => (rel as any).toJSON()),
      metadata: (this.metadata as any).toJSON(),
      retrievedAt: this.retrievedAt,
      source: this.source,
    };
  }

  /**
   * Creates StoryContext from JSON data
   */
  public static fromJSON(data: any): StoryContextModel {
    const storyContext = new StoryContextModel();
    
    storyContext.jiraIssues = (data.jiraIssues || []).map((issue: any) => 
      JiraIssueModel.fromJSON(issue)
    );
    storyContext.confluencePages = (data.confluencePages || []).map((page: any) => 
      ConfluencePageModel.fromJSON(page)
    );
    storyContext.relationships = (data.relationships || []).map((rel: any) => 
      RelationshipModel.fromJSON(rel)
    );
    storyContext.metadata = ContextMetadataModel.fromJSON(data.metadata || {});
    storyContext.retrievedAt = new Date(data.retrievedAt || new Date());
    storyContext.source = data.source || 'mcp-server';

    return storyContext;
  }
}
