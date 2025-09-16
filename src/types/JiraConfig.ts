export interface JiraCredentials {
  baseUrl: string;               // Jira instance URL
  username: string;              // Username or email
  apiToken: string;              // API token
  timeout?: number;              // Request timeout in ms (default: 10000)
  maxRetries?: number;           // Maximum retry attempts (default: 3)
}

export interface JiraClientConfig {
  credentials: JiraCredentials;  // Authentication credentials
  defaultFields?: string[];      // Default fields to include
  defaultMaxResults?: number;    // Default max results for searches
  retryDelay?: number;           // Base delay for retries in ms
  maxRetryDelay?: number;        // Maximum delay for retries in ms
}

export interface JiraRequest {
  method: string;                // HTTP method
  url: string;                   // Request URL
  headers: Record<string, string>; // Request headers
  data?: any;                    // Request body
}

export interface JiraResponse {
  status: number;                // HTTP status code
  statusText: string;            // HTTP status text
  headers: Record<string, string>; // Response headers
  data?: any;                    // Response body
}