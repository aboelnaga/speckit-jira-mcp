import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { MCPToolRegistry } from '../services/MCPToolRegistry.js';
import { GetStoryContextTool } from '../tools/GetStoryContextTool.js';
import { SearchIssuesTool } from '../tools/SearchIssuesTool.js';
import { ServerConfigModel } from '../models/Config.js';

export class MCPServer {
  private server: Server;
  private toolRegistry: MCPToolRegistry;
  private config: ServerConfigModel;
  private isRunning: boolean = false;

  constructor(config?: ServerConfigModel) {
    this.config = config || ServerConfigModel.fromEnvironment();
    this.toolRegistry = new MCPToolRegistry();
    this.server = new Server(
      {
        name: 'speckit-jira-mcp',
        version: '1.0.0',
      }
    );

    this.setupToolHandlers();
    this.registerTools();
  }

  /**
   * Starts the MCP server
   */
  public async start(): Promise<void> {
    if (this.isRunning) {
      throw new Error('Server is already running');
    }

    try {
      // Validate configuration
      this.config.validate();

      // Create transport
      const transport = new StdioServerTransport();
      
      // Connect server to transport
      await this.server.connect(transport);
      
      this.isRunning = true;
      console.error('MCP Server started successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Failed to start MCP Server:', errorMessage);
      throw error;
    }
  }

  /**
   * Stops the MCP server
   */
  public async stop(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    try {
      // Cleanup tools
      this.toolRegistry.clearTools();
      
      this.isRunning = false;
      console.error('MCP Server stopped');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error stopping MCP Server:', errorMessage);
      throw error;
    }
  }

  /**
   * Sets up tool handlers
   */
  private setupToolHandlers(): void {
    // List tools handler
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      const tools = this.toolRegistry.listTools();
      return {
        tools: tools.map(tool => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
        })),
      };
    });

    // Call tool handler
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      
      try {
        const result = await this.toolRegistry.executeTool(name, args);
        
        if (result.success) {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(result.data, null, 2),
              },
            ],
          };
        } else {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(result.error, null, 2),
              },
            ],
            isError: true,
          };
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                error: 'Tool execution failed',
                message: errorMessage,
              }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });
  }

  /**
   * Registers all tools with the registry
   */
  private registerTools(): void {
    try {
      // Create tools with configuration
      const getStoryContextTool = new GetStoryContextTool(
        this.config.jira,
        this.config.confluence
      );

      const searchIssuesTool = new SearchIssuesTool(this.config.jira);

      // Register tools
      this.toolRegistry.registerTool(getStoryContextTool);
      this.toolRegistry.registerTool(searchIssuesTool);

      console.error(`Registered ${this.toolRegistry.getToolCount()} tools`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Failed to register tools:', errorMessage);
      throw error;
    }
  }

  /**
   * Gets server status
   */
  public getStatus(): {
    isRunning: boolean;
    toolCount: number;
    configValid: boolean;
  } {
    let configValid = false;
    try {
      this.config.validate();
      configValid = true;
    } catch {
      configValid = false;
    }

    return {
      isRunning: this.isRunning,
      toolCount: this.toolRegistry.getToolCount(),
      configValid,
    };
  }

  /**
   * Gets tool registry
   */
  public getToolRegistry(): MCPToolRegistry {
    return this.toolRegistry;
  }

  /**
   * Gets server configuration
   */
  public getConfig(): ServerConfigModel {
    return this.config;
  }

  /**
   * Updates server configuration
   */
  public updateConfig(newConfig: ServerConfigModel): void {
    this.config = newConfig;
  }

  /**
   * Gets server statistics
   */
  public getStats(): {
    isRunning: boolean;
    toolCount: number;
    configValid: boolean;
    toolStats: any;
  } {
    return {
      ...this.getStatus(),
      toolStats: this.toolRegistry.getToolStats(),
    };
  }
}
