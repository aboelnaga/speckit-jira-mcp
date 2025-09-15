import { ConfluencePageModel } from '../models/ConfluencePage.js';
import type { ConfluenceConfig } from '../models/Config.js';

export interface ConfluenceSearchParams {
  query: string;
  limit: number;
  spaceKey?: string;
}

export interface ConfluenceSearchResult {
  pages: ConfluencePageModel[];
  total: number;
}

export interface ConfluencePageExcerpt {
  id: string;
  title: string;
  excerpt: string;
  url: string;
}

export class ConfluenceService {
  private config: ConfluenceConfig;
  private isAuthenticated: boolean = false;

  constructor(config: ConfluenceConfig) {
    this.config = config;
  }

  /**
   * Authenticates with Confluence API
   */
  public async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest('/rest/api/user/current', 'GET');
      this.isAuthenticated = response.status === 200;
      return this.isAuthenticated;
    } catch (error) {
      this.isAuthenticated = false;
      return false;
    }
  }

  /**
   * Searches for Confluence pages
   */
  public async searchPages(params: ConfluenceSearchParams): Promise<ConfluenceSearchResult> {
    if (!this.isAuthenticated) {
      throw new Error('Authentication failed');
    }

    const { query, limit, spaceKey } = params;

    // Validate query
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      throw new Error('Query cannot be empty');
    }

    // Validate limit
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new Error('limit must be between 1 and 100');
    }

    try {
      const searchParams = new URLSearchParams({
        cql: `text ~ "${query}"`,
        limit: limit.toString(),
        expand: 'space,version,body.storage',
      });

      if (spaceKey) {
        searchParams.set('cql', `text ~ "${query}" AND space = "${spaceKey}"`);
      }

      const response = await this.makeRequest(`/rest/api/content/search?${searchParams}`, 'GET');
      
      const pages = response.results.map((page: any) => ConfluencePageModel.fromConfluenceAPI(page));
      
      return {
        pages,
        total: response.size,
      };
    } catch (error) {
      if (error instanceof Error && error.message.includes('timeout')) {
        throw new Error('Request timeout');
      }
      if (error instanceof Error && error.message.includes('rate limit')) {
        throw new Error('Rate limit exceeded');
      }
      throw new Error('Confluence API error');
    }
  }

  /**
   * Gets a specific Confluence page by ID
   */
  public async getPage(pageId: string): Promise<ConfluencePageModel> {
    if (!this.isAuthenticated) {
      throw new Error('Authentication failed');
    }

    if (!pageId || typeof pageId !== 'string') {
      throw new Error('Page ID must be a non-empty string');
    }

    try {
      const response = await this.makeRequest(
        `/rest/api/content/${pageId}?expand=space,version,body.storage`,
        'GET'
      );
      return ConfluencePageModel.fromConfluenceAPI(response);
    } catch (error) {
      if (error instanceof Error && error.message.includes('404')) {
        throw new Error(`Page ${pageId} not found`);
      }
      throw new Error('Confluence API error');
    }
  }

  /**
   * Gets a page excerpt with specified length
   */
  public async getPageExcerpt(pageId: string, maxLength: number = 200): Promise<ConfluencePageExcerpt> {
    const page = await this.getPage(pageId);
    
    const excerpt = ConfluencePageModel.createExcerpt(page.content, maxLength);
    
    return {
      id: page.id,
      title: page.title,
      excerpt,
      url: page.url,
    };
  }

  /**
   * Gets all spaces accessible to the user
   */
  public async getSpaces(): Promise<any[]> {
    if (!this.isAuthenticated) {
      throw new Error('Authentication failed');
    }

    try {
      const response = await this.makeRequest('/rest/api/space?limit=100', 'GET');
      return response.results;
    } catch (error) {
      throw new Error('Failed to fetch spaces');
    }
  }

  /**
   * Gets a specific space by key
   */
  public async getSpace(spaceKey: string): Promise<any> {
    if (!this.isAuthenticated) {
      throw new Error('Authentication failed');
    }

    if (!spaceKey || typeof spaceKey !== 'string') {
      throw new Error('Space key must be a non-empty string');
    }

    try {
      const response = await this.makeRequest(`/rest/api/space/${spaceKey}`, 'GET');
      return response;
    } catch (error) {
      if (error instanceof Error && error.message.includes('404')) {
        throw new Error(`Space ${spaceKey} not found`);
      }
      throw new Error('Confluence API error');
    }
  }

  /**
   * Makes an authenticated request to Confluence API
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
   * Validates CQL (Confluence Query Language) syntax
   */
  public async validateCQL(cql: string): Promise<boolean> {
    try {
      const searchParams = new URLSearchParams({
        cql,
        limit: '1',
      });
      
      await this.makeRequest(`/rest/api/content/search?${searchParams}`, 'GET');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Gets page content as plain text (strips HTML)
   */
  public async getPageContentAsText(pageId: string): Promise<string> {
    const page = await this.getPage(pageId);
    
    // Remove HTML tags and decode entities
    return page.content
      .replace(/<[^>]*>/g, '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }
}
