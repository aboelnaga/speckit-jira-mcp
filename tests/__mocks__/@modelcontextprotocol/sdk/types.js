// Mock for @modelcontextprotocol/sdk/types.js
const CallToolRequestSchema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    arguments: { type: 'object' }
  },
  required: ['name']
};

const ListToolsRequestSchema = {
  type: 'object',
  properties: {}
};

const LATEST_PROTOCOL_VERSION = '2024-11-05';
const SUPPORTED_PROTOCOL_VERSIONS = ['2024-11-05'];

module.exports = {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  LATEST_PROTOCOL_VERSION,
  SUPPORTED_PROTOCOL_VERSIONS
};
