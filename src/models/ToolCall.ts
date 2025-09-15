export interface ToolCall {
  id: string;
  method: string;
  params: Record<string, any>;
  timestamp: Date;
}

export interface ToolResponse {
  id: string;
  result?: any;
  error?: ToolError | undefined;
  timestamp: Date;
}

export interface ToolError {
  code: string;
  message: string;
  details?: Record<string, any> | undefined;
  retryable: boolean;
}

export class ToolCallModel implements ToolCall {
  public id: string;
  public method: string;
  public params: Record<string, any>;
  public timestamp: Date;

  constructor(data: Partial<ToolCall> = {}) {
    this.id = data.id || this.generateId();
    this.method = data.method || '';
    this.params = data.params || {};
    this.timestamp = data.timestamp || new Date();
  }

  /**
   * Validates the ToolCall data
   */
  public validate(): void {
    // ID must be non-empty string
    if (!this.id || typeof this.id !== 'string' || this.id.trim().length === 0) {
      throw new Error('id must be a non-empty string');
    }

    // Method must be valid tool method
    if (!this.method || typeof this.method !== 'string' || this.method.trim().length === 0) {
      throw new Error('method must be a non-empty string');
    }

    // Params must be object
    if (typeof this.params !== 'object' || this.params === null || Array.isArray(this.params)) {
      throw new Error('params must be an object');
    }

    // Timestamp must be valid date
    if (!(this.timestamp instanceof Date) || isNaN(this.timestamp.getTime())) {
      throw new Error('timestamp must be a valid date');
    }
  }

  /**
   * Converts to plain object for JSON serialization
   */
  public toJSON(): ToolCall {
    return {
      id: this.id,
      method: this.method,
      params: this.params,
      timestamp: this.timestamp,
    };
  }

  /**
   * Creates ToolCall from JSON data
   */
  public static fromJSON(data: any): ToolCallModel {
    return new ToolCallModel({
      id: data.id || '',
      method: data.method || '',
      params: data.params || {},
      timestamp: new Date(data.timestamp || new Date()),
    });
  }

  /**
   * Generates a unique ID for the tool call
   */
  private generateId(): string {
    return `tool_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export class ToolResponseModel implements ToolResponse {
  public id: string;
  public result?: any;
  public error?: ToolError | undefined;
  public timestamp: Date;

  constructor(data: Partial<ToolResponse> = {}) {
    this.id = data.id || '';
    this.result = data.result;
    this.error = data.error;
    this.timestamp = data.timestamp || new Date();
  }

  /**
   * Validates the ToolResponse data
   */
  public validate(): void {
    // ID must match request ID
    if (!this.id || typeof this.id !== 'string' || this.id.trim().length === 0) {
      throw new Error('id must be a non-empty string');
    }

    // Either result or error must be present, not both
    if (this.result !== undefined && this.error !== undefined) {
      throw new Error('response cannot have both result and error');
    }

    if (this.result === undefined && this.error === undefined) {
      throw new Error('response must have either result or error');
    }

    // Timestamp must be valid date
    if (!(this.timestamp instanceof Date) || isNaN(this.timestamp.getTime())) {
      throw new Error('timestamp must be a valid date');
    }

    // If error is present, validate it
    if (this.error) {
      if (!this.error.code || typeof this.error.code !== 'string') {
        throw new Error('error.code must be a non-empty string');
      }
      if (!this.error.message || typeof this.error.message !== 'string') {
        throw new Error('error.message must be a non-empty string');
      }
      if (typeof this.error.retryable !== 'boolean') {
        throw new Error('error.retryable must be a boolean');
      }
    }
  }

  /**
   * Converts to plain object for JSON serialization
   */
  public toJSON(): ToolResponse {
    return {
      id: this.id,
      result: this.result,
      error: this.error,
      timestamp: this.timestamp,
    };
  }

  /**
   * Creates ToolResponse from JSON data
   */
  public static fromJSON(data: any): ToolResponseModel {
    return new ToolResponseModel({
      id: data.id || '',
      result: data.result,
      error: data.error,
      timestamp: new Date(data.timestamp || new Date()),
    });
  }

  /**
   * Creates a success response
   */
  public static success(id: string, result: any): ToolResponseModel {
    return new ToolResponseModel({
      id,
      result,
      timestamp: new Date(),
    });
  }

  /**
   * Creates an error response
   */
  public static error(id: string, error: ToolError): ToolResponseModel {
    return new ToolResponseModel({
      id,
      error,
      timestamp: new Date(),
    });
  }
}

export class ToolErrorModel implements ToolError {
  public code: string;
  public message: string;
  public details?: Record<string, any> | undefined;
  public retryable: boolean;

  constructor(data: Partial<ToolError> = {}) {
    this.code = data.code || 'UNKNOWN_ERROR';
    this.message = data.message || 'An unknown error occurred';
    this.details = data.details;
    this.retryable = data.retryable || false;
  }

  /**
   * Validates the ToolError data
   */
  public validate(): void {
    // Code must be non-empty string
    if (!this.code || typeof this.code !== 'string' || this.code.trim().length === 0) {
      throw new Error('code must be a non-empty string');
    }

    // Message must be non-empty string
    if (!this.message || typeof this.message !== 'string' || this.message.trim().length === 0) {
      throw new Error('message must be a non-empty string');
    }

    // Retryable must be boolean
    if (typeof this.retryable !== 'boolean') {
      throw new Error('retryable must be a boolean');
    }

    // Details must be object if present
    if (this.details !== undefined && (typeof this.details !== 'object' || this.details === null || Array.isArray(this.details))) {
      throw new Error('details must be an object if present');
    }
  }

  /**
   * Converts to plain object for JSON serialization
   */
  public toJSON(): ToolError {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
      retryable: this.retryable,
    };
  }

  /**
   * Creates ToolError from JSON data
   */
  public static fromJSON(data: any): ToolErrorModel {
    return new ToolErrorModel({
      code: data.code || 'UNKNOWN_ERROR',
      message: data.message || 'An unknown error occurred',
      details: data.details,
      retryable: data.retryable || false,
    });
  }

  /**
   * Creates a validation error
   */
  public static validationError(message: string, details?: Record<string, any>): ToolErrorModel {
    return new ToolErrorModel({
      code: 'VALIDATION_ERROR',
      message,
      details,
      retryable: false,
    });
  }

  /**
   * Creates an API error
   */
  public static apiError(service: string, message: string, retryable: boolean = true): ToolErrorModel {
    return new ToolErrorModel({
      code: `${service.toUpperCase()}_API_ERROR`,
      message,
      retryable,
    });
  }

  /**
   * Creates a tool not found error
   */
  public static toolNotFound(toolName: string): ToolErrorModel {
    return new ToolErrorModel({
      code: 'TOOL_NOT_FOUND',
      message: `Tool '${toolName}' not found`,
      retryable: false,
    });
  }
}
