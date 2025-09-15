export interface ContextMetadata {
  totalIssues: number;
  totalPages: number;
  searchQuery: string;
  searchDuration: number;
  apiCalls: number;
  errors: string[];
  warnings: string[];
}

export class ContextMetadataModel implements ContextMetadata {
  public totalIssues: number;
  public totalPages: number;
  public searchQuery: string;
  public searchDuration: number;
  public apiCalls: number;
  public errors: string[];
  public warnings: string[];

  constructor(data: Partial<ContextMetadata> = {}) {
    this.totalIssues = data.totalIssues || 0;
    this.totalPages = data.totalPages || 0;
    this.searchQuery = data.searchQuery || '';
    this.searchDuration = data.searchDuration || 0;
    this.apiCalls = data.apiCalls || 0;
    this.errors = data.errors || [];
    this.warnings = data.warnings || [];
  }

  /**
   * Validates the ContextMetadata data
   */
  public validate(): void {
    // TotalIssues and totalPages must be non-negative integers
    if (!Number.isInteger(this.totalIssues) || this.totalIssues < 0) {
      throw new Error('totalIssues must be a non-negative integer');
    }

    if (!Number.isInteger(this.totalPages) || this.totalPages < 0) {
      throw new Error('totalPages must be a non-negative integer');
    }

    // SearchQuery must be non-empty string
    if (!this.searchQuery || typeof this.searchQuery !== 'string' || this.searchQuery.trim().length === 0) {
      throw new Error('searchQuery must be a non-empty string');
    }

    // SearchDuration must be non-negative number
    if (typeof this.searchDuration !== 'number' || this.searchDuration < 0) {
      throw new Error('searchDuration must be a non-negative number');
    }

    // ApiCalls must be non-negative integer
    if (!Number.isInteger(this.apiCalls) || this.apiCalls < 0) {
      throw new Error('apiCalls must be a non-negative integer');
    }

    // Errors and warnings must be arrays of strings
    if (!Array.isArray(this.errors)) {
      throw new Error('errors must be an array');
    }

    this.errors.forEach((error, index) => {
      if (typeof error !== 'string') {
        throw new Error(`error at index ${index} must be a string`);
      }
    });

    if (!Array.isArray(this.warnings)) {
      throw new Error('warnings must be an array');
    }

    this.warnings.forEach((warning, index) => {
      if (typeof warning !== 'string') {
        throw new Error(`warning at index ${index} must be a string`);
      }
    });
  }

  /**
   * Converts to plain object for JSON serialization
   */
  public toJSON(): ContextMetadata {
    return {
      totalIssues: this.totalIssues,
      totalPages: this.totalPages,
      searchQuery: this.searchQuery,
      searchDuration: this.searchDuration,
      apiCalls: this.apiCalls,
      errors: this.errors,
      warnings: this.warnings,
    };
  }

  /**
   * Creates ContextMetadata from JSON data
   */
  public static fromJSON(data: any): ContextMetadataModel {
    const metadata = new ContextMetadataModel();
    
    metadata.totalIssues = data.totalIssues || 0;
    metadata.totalPages = data.totalPages || 0;
    metadata.searchQuery = data.searchQuery || '';
    metadata.searchDuration = data.searchDuration || 0;
    metadata.apiCalls = data.apiCalls || 0;
    metadata.errors = data.errors || [];
    metadata.warnings = data.warnings || [];

    return metadata;
  }

  /**
   * Adds an error to the metadata
   */
  public addError(error: string): void {
    if (typeof error === 'string' && error.trim().length > 0) {
      this.errors.push(error.trim());
    }
  }

  /**
   * Adds a warning to the metadata
   */
  public addWarning(warning: string): void {
    if (typeof warning === 'string' && warning.trim().length > 0) {
      this.warnings.push(warning.trim());
    }
  }

  /**
   * Increments API call count
   */
  public incrementApiCalls(count: number = 1): void {
    this.apiCalls += count;
  }

  /**
   * Sets search duration in milliseconds
   */
  public setSearchDuration(duration: number): void {
    this.searchDuration = duration;
  }

  /**
   * Updates totals based on results
   */
  public updateTotals(issuesCount: number, pagesCount: number): void {
    this.totalIssues = issuesCount;
    this.totalPages = pagesCount;
  }

  /**
   * Checks if there are any errors
   */
  public hasErrors(): boolean {
    return this.errors.length > 0;
  }

  /**
   * Checks if there are any warnings
   */
  public hasWarnings(): boolean {
    return this.warnings.length > 0;
  }

  /**
   * Gets a summary of the metadata
   */
  public getSummary(): string {
    const parts = [
      `Found ${this.totalIssues} Jira issues and ${this.totalPages} Confluence pages`,
      `Search took ${this.searchDuration}ms`,
      `Made ${this.apiCalls} API calls`,
    ];

    if (this.hasErrors()) {
      parts.push(`${this.errors.length} errors occurred`);
    }

    if (this.hasWarnings()) {
      parts.push(`${this.warnings.length} warnings`);
    }

    return parts.join(', ');
  }
}
