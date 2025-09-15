export interface ConfluencePage {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  lastModified: Date;
  url: string;
  space: string;
  version: number;
}

export class ConfluencePageModel implements ConfluencePage {
  public id: string;
  public title: string;
  public content: string;
  public excerpt: string;
  public author: string;
  public lastModified: Date;
  public url: string;
  public space: string;
  public version: number;

  constructor(data: Partial<ConfluencePage> = {}) {
    this.id = data.id || '';
    this.title = data.title || '';
    this.content = data.content || '';
    this.excerpt = data.excerpt || '';
    this.author = data.author || '';
    this.lastModified = data.lastModified || new Date();
    this.url = data.url || '';
    this.space = data.space || '';
    this.version = data.version || 1;
  }

  /**
   * Validates the ConfluencePage data
   */
  public validate(): void {
    // ID and title must be non-empty strings
    if (!this.id || typeof this.id !== 'string' || this.id.trim().length === 0) {
      throw new Error('id must be a non-empty string');
    }

    if (!this.title || typeof this.title !== 'string' || this.title.trim().length === 0) {
      throw new Error('title must be a non-empty string');
    }

    // Content or excerpt must be non-empty
    if ((!this.content || this.content.trim().length === 0) && 
        (!this.excerpt || this.excerpt.trim().length === 0)) {
      throw new Error('content or excerpt must be non-empty');
    }

    // LastModified must be valid date
    if (!(this.lastModified instanceof Date) || isNaN(this.lastModified.getTime())) {
      throw new Error('lastModified must be a valid date');
    }

    // URL must be valid URL format
    try {
      new URL(this.url);
    } catch {
      throw new Error('url must be a valid URL format');
    }

    // Version must be positive integer
    if (!Number.isInteger(this.version) || this.version < 1) {
      throw new Error('version must be a positive integer');
    }

    // Author must be string
    if (typeof this.author !== 'string') {
      throw new Error('author must be a string');
    }

    // Space must be string
    if (typeof this.space !== 'string') {
      throw new Error('space must be a string');
    }

    // Content must be string
    if (typeof this.content !== 'string') {
      throw new Error('content must be a string');
    }

    // Excerpt must be string
    if (typeof this.excerpt !== 'string') {
      throw new Error('excerpt must be a string');
    }
  }

  /**
   * Converts to plain object for JSON serialization
   */
  public toJSON(): ConfluencePage {
    return {
      id: this.id,
      title: this.title,
      content: this.content,
      excerpt: this.excerpt,
      author: this.author,
      lastModified: this.lastModified,
      url: this.url,
      space: this.space,
      version: this.version,
    };
  }

  /**
   * Creates ConfluencePage from JSON data
   */
  public static fromJSON(data: any): ConfluencePageModel {
    const page = new ConfluencePageModel();
    
    page.id = data.id || '';
    page.title = data.title || '';
    page.content = data.content || '';
    page.excerpt = data.excerpt || '';
    page.author = data.author || '';
    page.lastModified = new Date(data.lastModified || new Date());
    page.url = data.url || '';
    page.space = data.space || '';
    page.version = data.version || 1;

    return page;
  }

  /**
   * Creates ConfluencePage from Confluence API response
   */
  public static fromConfluenceAPI(data: any): ConfluencePageModel {
    const page = new ConfluencePageModel();
    
    page.id = data.id || '';
    page.title = data.title || '';
    page.content = data.body?.storage?.value || '';
    page.excerpt = data.excerpt || '';
    page.author = data.version?.by?.displayName || '';
    page.lastModified = new Date(data.version?.when || new Date());
    page.url = data._links?.webui || '';
    page.space = data.space?.key || '';
    page.version = data.version?.number || 1;

    return page;
  }

  /**
   * Creates excerpt from content with specified length
   */
  public static createExcerpt(content: string, maxLength: number = 200): string {
    if (!content || content.length <= maxLength) {
      return content;
    }

    // Remove HTML tags for excerpt
    const textContent = content.replace(/<[^>]*>/g, '');
    
    if (textContent.length <= maxLength) {
      return textContent;
    }

    // Find the last complete word within the limit
    const truncated = textContent.substring(0, maxLength);
    const lastSpaceIndex = truncated.lastIndexOf(' ');
    
    if (lastSpaceIndex > maxLength * 0.8) {
      return truncated.substring(0, lastSpaceIndex) + '...';
    }
    
    return truncated + '...';
  }
}
