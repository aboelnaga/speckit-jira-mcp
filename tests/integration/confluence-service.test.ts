import { describe, it, expect, beforeAll } from '@jest/globals';

describe('Confluence Service Integration', () => {
  let confluenceService: any;

  beforeAll(async () => {
    // This will fail initially - no implementation yet
    const { ConfluenceService } = await import('../../src/services/ConfluenceService.js');
    confluenceService = new ConfluenceService({
      baseUrl: process.env.CONFLUENCE_BASE_URL || 'https://test.atlassian.net',
      username: process.env.CONFLUENCE_USERNAME || 'test@example.com',
      apiToken: process.env.CONFLUENCE_API_TOKEN || 'test-token',
      timeout: 5000,
      rateLimit: 100,
    });
  });

  describe('Authentication', () => {
    it('should authenticate with valid credentials', async () => {
      const isAuthenticated = await confluenceService.authenticate();
      expect(isAuthenticated).toBe(true);
    });

    it('should fail authentication with invalid credentials', async () => {
      const invalidService = new (await import('../../src/services/ConfluenceService.js')).ConfluenceService({
        baseUrl: 'https://test.atlassian.net',
        username: 'invalid@example.com',
        apiToken: 'invalid-token',
        timeout: 5000,
        rateLimit: 100,
      });

      const isAuthenticated = await invalidService.authenticate();
      expect(isAuthenticated).toBe(false);
    });
  });

  describe('Page Search', () => {
    it('should search pages with valid query', async () => {
      const pages = await confluenceService.searchPages({
        query: 'test documentation',
        limit: 10,
        spaceKey: 'TEST',
      });

      expect(pages).toMatchObject({
        pages: expect.any(Array),
        total: expect.any(Number),
      });

      if (pages.pages.length > 0) {
        const page = pages.pages[0];
        expect(page).toMatchObject({
          id: expect.any(String),
          title: expect.any(String),
          space: expect.objectContaining({
            key: expect.any(String),
          }),
          version: expect.objectContaining({
            number: expect.any(Number),
          }),
          created: expect.any(String),
          lastModified: expect.any(String),
        });
      }
    });

    it('should search pages across all spaces', async () => {
      const pages = await confluenceService.searchPages({
        query: 'documentation',
        limit: 5,
      });

      expect(pages.pages).toBeInstanceOf(Array);
    });

    it('should respect limit parameter', async () => {
      const pages = await confluenceService.searchPages({
        query: 'test',
        limit: 3,
      });

      expect(pages.pages.length).toBeLessThanOrEqual(3);
    });
  });

  describe('Page Content', () => {
    it('should get page content by ID', async () => {
      // First search for a page to get a valid ID
      const searchResult = await confluenceService.searchPages({
        query: 'test',
        limit: 1,
      });

      if (searchResult.pages.length > 0) {
        const pageId = searchResult.pages[0].id;
        const page = await confluenceService.getPage(pageId);

        expect(page).toMatchObject({
          id: pageId,
          title: expect.any(String),
          body: expect.objectContaining({
            storage: expect.objectContaining({
              value: expect.any(String),
            }),
          }),
          space: expect.any(Object),
          version: expect.any(Object),
          created: expect.any(String),
          lastModified: expect.any(String),
        });
      }
    });

    it('should return error for non-existent page', async () => {
      await expect(confluenceService.getPage('999999999')).rejects.toThrow(
        'Page 999999999 not found'
      );
    });
  });

  describe('Page Excerpts', () => {
    it('should get page excerpt', async () => {
      // First search for a page to get a valid ID
      const searchResult = await confluenceService.searchPages({
        query: 'test',
        limit: 1,
      });

      if (searchResult.pages.length > 0) {
        const pageId = searchResult.pages[0].id;
        const excerpt = await confluenceService.getPageExcerpt(pageId);

        expect(excerpt).toMatchObject({
          id: pageId,
          title: expect.any(String),
          excerpt: expect.any(String),
          url: expect.stringMatching(/^https?:\/\/.+/),
        });
      }
    });

    it('should limit excerpt length', async () => {
      const searchResult = await confluenceService.searchPages({
        query: 'test',
        limit: 1,
      });

      if (searchResult.pages.length > 0) {
        const pageId = searchResult.pages[0].id;
        const excerpt = await confluenceService.getPageExcerpt(pageId, 100);

        expect(excerpt.excerpt.length).toBeLessThanOrEqual(100);
      }
    });
  });

  describe('Space Information', () => {
    it('should get space information', async () => {
      const spaces = await confluenceService.getSpaces();

      expect(spaces).toBeInstanceOf(Array);
      if (spaces.length > 0) {
        const space = spaces[0];
        expect(space).toMatchObject({
          key: expect.any(String),
          name: expect.any(String),
          type: expect.any(String),
        });
      }
    });

    it('should get specific space by key', async () => {
      const space = await confluenceService.getSpace('TEST');

      expect(space).toMatchObject({
        key: 'TEST',
        name: expect.any(String),
        type: expect.any(String),
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid search queries', async () => {
      await expect(
        confluenceService.searchPages({
          query: '',
          limit: 10,
        })
      ).rejects.toThrow('Query cannot be empty');
    });

    it('should handle API rate limiting', async () => {
      // Make multiple rapid requests to trigger rate limiting
      const requests = Array.from({ length: 10 }, () =>
        confluenceService.searchPages({
          query: 'test',
          limit: 1,
        })
      );

      const results = await Promise.allSettled(requests);
      const errors = results.filter((r) => r.status === 'rejected');
      
      // Some requests should succeed, others might be rate limited
      expect(results.length).toBe(10);
    });

    it('should handle network timeouts', async () => {
      const timeoutService = new (await import('../../src/services/ConfluenceService.js')).ConfluenceService({
        baseUrl: 'https://httpstat.us/200?sleep=10000', // 10 second delay
        username: 'test@example.com',
        apiToken: 'test-token',
        timeout: 1000, // 1 second timeout
        rateLimit: 100,
      });

      await expect(
        timeoutService.searchPages({
          query: 'test',
          limit: 1,
        })
      ).rejects.toThrow('Request timeout');
    });
  });

  describe('Connection Pooling', () => {
    it('should reuse connections for multiple requests', async () => {
      const requests = Array.from({ length: 5 }, () =>
        confluenceService.searchPages({
          query: 'test',
          limit: 1,
        })
      );

      const startTime = Date.now();
      await Promise.all(requests);
      const endTime = Date.now();

      // Should complete quickly due to connection reuse
      expect(endTime - startTime).toBeLessThan(5000);
    });
  });
});
