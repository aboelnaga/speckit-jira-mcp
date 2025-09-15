export interface ServerConfig {
  jira: JiraConfig;
  confluence: ConfluenceConfig;
  server: ServerSettings;
  logging: LoggingConfig;
}

export interface JiraConfig {
  baseUrl: string;
  apiToken: string;
  username: string;
  timeout: number;
  rateLimit: number;
}

export interface ConfluenceConfig {
  baseUrl: string;
  apiToken: string;
  username: string;
  timeout: number;
  rateLimit: number;
}

export interface ServerSettings {
  port: number;
  maxConcurrentRequests: number;
  requestTimeout: number;
  enableCaching: boolean;
  cacheTtl: number;
}

export interface LoggingConfig {
  level: LogLevel;
  format: LogFormat;
  output: LogOutput;
  enableStructuredLogging: boolean;
}

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
}

export enum LogFormat {
  JSON = 'json',
  SIMPLE = 'simple',
  COMBINED = 'combined',
}

export enum LogOutput {
  CONSOLE = 'console',
  FILE = 'file',
  BOTH = 'both',
}

export class ServerConfigModel implements ServerConfig {
  public jira: JiraConfig;
  public confluence: ConfluenceConfig;
  public server: ServerSettings;
  public logging: LoggingConfig;

  constructor(data: Partial<ServerConfig> = {}) {
    this.jira = data.jira || {
      baseUrl: '',
      apiToken: '',
      username: '',
      timeout: 30000,
      rateLimit: 100,
    };
    this.confluence = data.confluence || {
      baseUrl: '',
      apiToken: '',
      username: '',
      timeout: 30000,
      rateLimit: 100,
    };
    this.server = data.server || {
      port: 3000,
      maxConcurrentRequests: 10,
      requestTimeout: 30000,
      enableCaching: false,
      cacheTtl: 300,
    };
    this.logging = data.logging || {
      level: LogLevel.INFO,
      format: LogFormat.JSON,
      output: LogOutput.CONSOLE,
      enableStructuredLogging: true,
    };
  }

  /**
   * Validates the ServerConfig data
   */
  public validate(): void {
    this.validateJiraConfig();
    this.validateConfluenceConfig();
    this.validateServerSettings();
    this.validateLoggingConfig();
  }

  private validateJiraConfig(): void {
    const { jira } = this;
    
    if (!jira.baseUrl || typeof jira.baseUrl !== 'string') {
      throw new Error('jira.baseUrl must be a non-empty string');
    }

    if (!jira.apiToken || typeof jira.apiToken !== 'string') {
      throw new Error('jira.apiToken must be a non-empty string');
    }

    if (!jira.username || typeof jira.username !== 'string') {
      throw new Error('jira.username must be a non-empty string');
    }

    if (!Number.isInteger(jira.timeout) || jira.timeout <= 0) {
      throw new Error('jira.timeout must be a positive integer');
    }

    if (!Number.isInteger(jira.rateLimit) || jira.rateLimit <= 0) {
      throw new Error('jira.rateLimit must be a positive integer');
    }
  }

  private validateConfluenceConfig(): void {
    const { confluence } = this;
    
    if (!confluence.baseUrl || typeof confluence.baseUrl !== 'string') {
      throw new Error('confluence.baseUrl must be a non-empty string');
    }

    if (!confluence.apiToken || typeof confluence.apiToken !== 'string') {
      throw new Error('confluence.apiToken must be a non-empty string');
    }

    if (!confluence.username || typeof confluence.username !== 'string') {
      throw new Error('confluence.username must be a non-empty string');
    }

    if (!Number.isInteger(confluence.timeout) || confluence.timeout <= 0) {
      throw new Error('confluence.timeout must be a positive integer');
    }

    if (!Number.isInteger(confluence.rateLimit) || confluence.rateLimit <= 0) {
      throw new Error('confluence.rateLimit must be a positive integer');
    }
  }

  private validateServerSettings(): void {
    const { server } = this;
    
    if (!Number.isInteger(server.port) || server.port <= 0 || server.port > 65535) {
      throw new Error('server.port must be a valid port number (1-65535)');
    }

    if (!Number.isInteger(server.maxConcurrentRequests) || server.maxConcurrentRequests <= 0) {
      throw new Error('server.maxConcurrentRequests must be a positive integer');
    }

    if (!Number.isInteger(server.requestTimeout) || server.requestTimeout <= 0) {
      throw new Error('server.requestTimeout must be a positive integer');
    }

    if (typeof server.enableCaching !== 'boolean') {
      throw new Error('server.enableCaching must be a boolean');
    }

    if (!Number.isInteger(server.cacheTtl) || server.cacheTtl <= 0) {
      throw new Error('server.cacheTtl must be a positive integer');
    }
  }

  private validateLoggingConfig(): void {
    const { logging } = this;
    
    if (!Object.values(LogLevel).includes(logging.level)) {
      throw new Error(`logging.level must be one of: ${Object.values(LogLevel).join(', ')}`);
    }

    if (!Object.values(LogFormat).includes(logging.format)) {
      throw new Error(`logging.format must be one of: ${Object.values(LogFormat).join(', ')}`);
    }

    if (!Object.values(LogOutput).includes(logging.output)) {
      throw new Error(`logging.output must be one of: ${Object.values(LogOutput).join(', ')}`);
    }

    if (typeof logging.enableStructuredLogging !== 'boolean') {
      throw new Error('logging.enableStructuredLogging must be a boolean');
    }
  }

  /**
   * Converts to plain object for JSON serialization
   */
  public toJSON(): ServerConfig {
    return {
      jira: this.jira,
      confluence: this.confluence,
      server: this.server,
      logging: this.logging,
    };
  }

  /**
   * Creates ServerConfig from JSON data
   */
  public static fromJSON(data: any): ServerConfigModel {
    return new ServerConfigModel(data);
  }

  /**
   * Creates ServerConfig from environment variables
   */
  public static fromEnvironment(): ServerConfigModel {
    const config = new ServerConfigModel();
    
    // Jira configuration
    config.jira.baseUrl = process.env.JIRA_BASE_URL || '';
    config.jira.apiToken = process.env.JIRA_API_TOKEN || '';
    config.jira.username = process.env.JIRA_USERNAME || '';
    config.jira.timeout = parseInt(process.env.JIRA_TIMEOUT || '30000', 10);
    config.jira.rateLimit = parseInt(process.env.JIRA_RATE_LIMIT || '100', 10);

    // Confluence configuration
    config.confluence.baseUrl = process.env.CONFLUENCE_BASE_URL || '';
    config.confluence.apiToken = process.env.CONFLUENCE_API_TOKEN || '';
    config.confluence.username = process.env.CONFLUENCE_USERNAME || '';
    config.confluence.timeout = parseInt(process.env.CONFLUENCE_TIMEOUT || '30000', 10);
    config.confluence.rateLimit = parseInt(process.env.CONFLUENCE_RATE_LIMIT || '100', 10);

    // Server settings
    config.server.port = parseInt(process.env.PORT || '3000', 10);
    config.server.maxConcurrentRequests = parseInt(process.env.MAX_CONCURRENT_REQUESTS || '10', 10);
    config.server.requestTimeout = parseInt(process.env.REQUEST_TIMEOUT || '30000', 10);
    config.server.enableCaching = process.env.ENABLE_CACHING === 'true';
    config.server.cacheTtl = parseInt(process.env.CACHE_TTL || '300', 10);

    // Logging configuration
    config.logging.level = (process.env.LOG_LEVEL as LogLevel) || LogLevel.INFO;
    config.logging.format = (process.env.LOG_FORMAT as LogFormat) || LogFormat.JSON;
    config.logging.output = (process.env.LOG_OUTPUT as LogOutput) || LogOutput.CONSOLE;
    config.logging.enableStructuredLogging = process.env.ENABLE_STRUCTURED_LOGGING !== 'false';

    return config;
  }

  /**
   * Validates that all required environment variables are set
   */
  public static validateEnvironment(): void {
    const required = [
      'JIRA_BASE_URL',
      'JIRA_API_TOKEN',
      'JIRA_USERNAME',
      'CONFLUENCE_BASE_URL',
      'CONFLUENCE_API_TOKEN',
      'CONFLUENCE_USERNAME',
    ];

    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }
}
