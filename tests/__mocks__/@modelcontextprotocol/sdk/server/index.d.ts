// Mock type definitions for @modelcontextprotocol/sdk/server/index.js
export declare class Server {
  constructor(transport: any, capabilities?: any);
  start(): Promise<void>;
  stop(): Promise<void>;
  listTools(): Promise<any[]>;
  callTool(name: string, params: any): Promise<any>;
}
