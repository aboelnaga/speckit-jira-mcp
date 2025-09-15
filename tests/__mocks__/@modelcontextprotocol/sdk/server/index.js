// Mock for @modelcontextprotocol/sdk/server/index.js
class Server {
  constructor(transport, capabilities) {
    this.transport = transport;
    this.capabilities = capabilities;
    this.tools = new Map();
    this.requestHandlers = new Map();
  }

  async start() {
    return Promise.resolve();
  }

  async stop() {
    return Promise.resolve();
  }

  async connect(transport) {
    this.transport = transport;
    return Promise.resolve();
  }

  setRequestHandler(schema, handler) {
    this.requestHandlers.set(schema, handler);
  }

  async listTools() {
    return Array.from(this.tools.values());
  }

  async callTool(name, params) {
    const tool = this.tools.get(name);
    if (!tool) {
      throw new Error(`Tool ${name} not found`);
    }
    return await tool.execute(params);
  }
}

module.exports = { Server };
