export interface RetryOptions {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  jitter: number;
}

export const defaultRetryOptions: RetryOptions = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  jitter: 0.25,
};

export function calculateRetryDelay(attempt: number, options: RetryOptions): number {
  const exponentialDelay = options.baseDelay * Math.pow(2, attempt);
  const delay = Math.min(exponentialDelay, options.maxDelay);
  
  // Add jitter to prevent thundering herd
  const jitterAmount = delay * options.jitter * (Math.random() * 2 - 1);
  return Math.max(0, delay + jitterAmount);
}

export function shouldRetry(error: any, attempt: number, maxRetries: number): boolean {
  // Don't retry if we've exceeded max retries
  if (attempt >= maxRetries) {
    return false;
  }

  // Don't retry client errors (4xx) except 429 (rate limit)
  if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
    return error.statusCode === 429; // Only retry rate limit errors
  }

  // Retry server errors (5xx) and network errors
  if (error.statusCode && error.statusCode >= 500) {
    return true;
  }

  // Retry network errors
  if (error.code === 'NETWORK_ERROR' || error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT') {
    return true;
  }

  return false;
}

export async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = defaultRetryOptions
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (!shouldRetry(error, attempt, options.maxRetries)) {
        throw error;
      }
      
      if (attempt < options.maxRetries) {
        const delay = calculateRetryDelay(attempt, options);
        await sleep(delay);
      }
    }
  }
  
  throw lastError;
}