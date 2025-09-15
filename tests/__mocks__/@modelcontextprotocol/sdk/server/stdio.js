// Mock for @modelcontextprotocol/sdk/server/stdio.js
class StdioServerTransport {
  constructor() {
    this.connected = false;
  }

  async start() {
    this.connected = true;
    return Promise.resolve();
  }

  async stop() {
    this.connected = false;
    return Promise.resolve();
  }

  isConnected() {
    return this.connected;
  }
}

module.exports = { StdioServerTransport };
