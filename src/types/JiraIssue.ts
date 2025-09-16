export interface JiraIssue {
  key: string;                    // Issue key (e.g., "PROJ-123")
  summary: string;                // Issue title/summary
  description?: string;           // Issue description (optional)
  status: JiraStatus;            // Current status
  assignee?: JiraUser | undefined; // Assigned user (optional)
  reporter: JiraUser;            // User who created the issue
  priority?: JiraPriority | undefined; // Issue priority (optional)
  labels: string[];              // Issue labels
  components: JiraComponent[];   // Project components
  fixVersions: JiraVersion[];    // Fix versions
  created: Date;                 // Creation timestamp
  updated: Date;                 // Last update timestamp
  issueType: JiraIssueType;      // Type of issue (Story, Bug, etc.)
  project: JiraProject;          // Project information
}

export interface JiraStatus {
  id: string;                    // Status ID
  name: string;                  // Status name (e.g., "To Do", "In Progress")
  description?: string;          // Status description
  category: JiraStatusCategory;  // Status category
}

export interface JiraStatusCategory {
  id: number;                    // Category ID
  key: string;                   // Category key
  colorName: string;             // Color name for UI
  name: string;                  // Category name
}

export interface JiraUser {
  accountId: string;             // User account ID
  displayName: string;           // User display name
  emailAddress?: string;         // User email (if available)
  avatarUrls: JiraAvatarUrls;    // User avatar URLs
  active: boolean;               // Whether user is active
}

export interface JiraAvatarUrls {
  '16x16': string;               // 16x16 avatar URL
  '24x24': string;               // 24x24 avatar URL
  '32x32': string;               // 32x32 avatar URL
  '48x48': string;               // 48x48 avatar URL
}

export interface JiraPriority {
  id: string;                    // Priority ID
  name: string;                  // Priority name (e.g., "High", "Medium")
  iconUrl?: string;              // Priority icon URL
}

export interface JiraComponent {
  id: string;                    // Component ID
  name: string;                  // Component name
  description?: string;          // Component description
}

export interface JiraVersion {
  id: string;                    // Version ID
  name: string;                  // Version name
  description?: string;          // Version description
  released: boolean;             // Whether version is released
  releaseDate?: Date | undefined; // Release date (if released)
}

export interface JiraIssueType {
  id: string;                    // Issue type ID
  name: string;                  // Issue type name (e.g., "Story", "Bug")
  description?: string;          // Issue type description
  iconUrl?: string;              // Issue type icon URL
  subtask: boolean;              // Whether this is a subtask type
}

export interface JiraProject {
  id: string;                    // Project ID
  key: string;                   // Project key (e.g., "PROJ")
  name: string;                  // Project name
  projectTypeKey: string;        // Project type key
  avatarUrls: JiraAvatarUrls;    // Project avatar URLs
}