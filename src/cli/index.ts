#!/usr/bin/env node

import { MCPServer } from '../server/MCPServer.js';
import { ServerConfigModel } from '../models/Config.js';

/**
 * Main CLI entry point
 */
async function main(): Promise<void> {
  try {
    // Load configuration from environment
    const config = ServerConfigModel.fromEnvironment();
    
    // Create and start server
    const server = new MCPServer(config);
    await server.start();
    
    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      console.error('Received SIGINT, shutting down gracefully...');
      await server.stop();
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      console.error('Received SIGTERM, shutting down gracefully...');
      await server.stop();
      process.exit(0);
    });
    
    // Keep the process alive
    process.stdin.resume();
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Failed to start MCP Server:', errorMessage);
    process.exit(1);
  }
}

// Run the main function
main().catch(error => {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  console.error('Unhandled error:', errorMessage);
  process.exit(1);
});
