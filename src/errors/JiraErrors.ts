import { JiraRequest, JiraResponse } from '../types/JiraConfig';

export abstract class JiraError extends Error {
  abstract readonly code: string;
  abstract readonly statusCode?: number;
  readonly request?: JiraRequest | undefined;
  readonly response?: JiraResponse | undefined;

  constructor(message: string, request?: JiraRequest | undefined, response?: JiraResponse | undefined) {
    super(message);
    this.name = this.constructor.name;
    this.request = request;
    this.response = response;
  }
}

export class AuthenticationError extends JiraError {
  readonly code = 'AUTHENTICATION_ERROR';
  readonly statusCode = 401;

  constructor(message: string = 'Authentication failed', request?: JiraRequest, response?: JiraResponse) {
    super(message, request, response);
  }
}

export class NotFoundError extends JiraError {
  readonly code = 'NOT_FOUND';
  readonly statusCode = 404;

  constructor(message: string = 'Resource not found', request?: JiraRequest, response?: JiraResponse) {
    super(message, request, response);
  }
}

export class ValidationError extends JiraError {
  readonly code = 'VALIDATION_ERROR';
  readonly statusCode = 400;

  constructor(message: string = 'Validation failed', request?: JiraRequest, response?: JiraResponse) {
    super(message, request, response);
  }
}

export class RateLimitError extends JiraError {
  readonly code = 'RATE_LIMIT';
  readonly statusCode = 429;

  constructor(message: string = 'Rate limit exceeded', request?: JiraRequest, response?: JiraResponse) {
    super(message, request, response);
  }
}

export class NetworkError extends JiraError {
  readonly code = 'NETWORK_ERROR';
  readonly statusCode = undefined;

  constructor(message: string = 'Network error occurred', request?: JiraRequest | undefined, response?: JiraResponse | undefined) {
    super(message, request, response);
  }
}

export class JiraAPIError extends JiraError {
  readonly code = 'JIRA_API_ERROR';
  readonly statusCode = undefined;

  constructor(message: string = 'Jira API error', request?: JiraRequest | undefined, response?: JiraResponse | undefined) {
    super(message, request, response);
  }
}