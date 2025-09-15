// Mock type definitions for @modelcontextprotocol/sdk/server/stdio.js
export declare class StdioServerTransport {
  constructor();
  start(): Promise<void>;
  stop(): Promise<void>;
  isConnected(): boolean;
}
