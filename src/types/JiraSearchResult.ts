import { JiraIssue } from './JiraIssue';

export interface JiraSearchResult {
  issues: JiraIssue[];           // Array of matching issues
  total: number;                 // Total number of matching issues
  startAt: number;               // Starting index of results
  maxResults: number;            // Maximum results per page
  expand?: string;               // Expand parameters used
}

export interface JiraSearchOptions {
  jql: string;                   // JQL query string
  startAt?: number;              // Starting index (default: 0)
  maxResults?: number;           // Maximum results (default: 50, max: 100)
  fields?: string[];             // Fields to include (default: all)
  expand?: string[];             // Fields to expand (default: none)
}

export interface JiraGetIssueOptions {
  fields?: string[];             // Fields to include (default: all)
  expand?: string[];             // Fields to expand (default: none)
}