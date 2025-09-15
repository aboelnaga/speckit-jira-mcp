import { ToolErrorModel } from '../models/ToolCall.js';

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: any;
  execute(params: any): Promise<any>;
  initialize?(): Promise<void>;
  cleanup?(): Promise<void>;
}

export interface ToolSchema {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  };
}

export class MCPToolRegistry {
  private tools: Map<string, MCPTool> = new Map();

  /**
   * Registers a tool with the registry
   */
  public registerTool(tool: MCPTool): void {
    if (this.tools.has(tool.name)) {
      throw new Error(`Tool ${tool.name} is already registered`);
    }

    // Initialize the tool if it has an initialize method
    if (tool.initialize) {
      tool.initialize().catch(error => {
        console.error(`Failed to initialize tool ${tool.name}:`, error);
      });
    }

    this.tools.set(tool.name, tool);
  }

  /**
   * Unregisters a tool from the registry
   */
  public unregisterTool(toolName: string): void {
    const tool = this.tools.get(toolName);
    if (tool) {
      // Cleanup the tool if it has a cleanup method
      if (tool.cleanup) {
        tool.cleanup().catch(error => {
          console.error(`Failed to cleanup tool ${toolName}:`, error);
        });
      }
      this.tools.delete(toolName);
    }
  }

  /**
   * Gets all registered tools
   */
  public getRegisteredTools(): MCPTool[] {
    return Array.from(this.tools.values());
  }

  /**
   * Gets a specific tool by name
   */
  public getTool(toolName: string): MCPTool | undefined {
    return this.tools.get(toolName);
  }

  /**
   * Executes a tool with the given parameters
   */
  public async executeTool(toolName: string, params: any): Promise<any> {
    const tool = this.tools.get(toolName);
    
    if (!tool) {
      return {
        success: false,
        error: ToolErrorModel.toolNotFound(toolName).toJSON(),
      };
    }

    try {
      // Validate parameters if the tool has a schema
      if (tool.inputSchema) {
        const isValid = this.validateToolParameters(toolName, params);
        if (!isValid) {
          return {
            success: false,
            error: ToolErrorModel.validationError(
              'Invalid parameters',
              { toolName, params }
            ).toJSON(),
          };
        }
      }

      const result = await tool.execute(params);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      console.error(`Error executing tool ${toolName}:`, error);
      
      return {
        success: false,
        error: ToolErrorModel.apiError(
          'Tool Execution',
          error instanceof Error ? error.message : 'Unknown error',
          false
        ).toJSON(),
      };
    }
  }

  /**
   * Gets the schema for a specific tool
   */
  public getToolSchema(toolName: string): ToolSchema | undefined {
    const tool = this.tools.get(toolName);
    
    if (!tool) {
      return undefined;
    }

    return {
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema || {
        type: 'object',
        properties: {},
        required: [],
      },
    };
  }

  /**
   * Validates tool parameters against the tool's schema
   */
  public validateToolParameters(toolName: string, params: any): boolean {
    const tool = this.tools.get(toolName);
    
    if (!tool || !tool.inputSchema) {
      return true; // No schema to validate against
    }

    const schema = tool.inputSchema;
    
    // Check if params is an object
    if (typeof params !== 'object' || params === null || Array.isArray(params)) {
      return false;
    }

    // Check required fields
    if (schema.required) {
      for (const field of schema.required) {
        if (!(field in params)) {
          return false;
        }
      }
    }

    // Check field types
    if (schema.properties) {
      for (const [field, fieldSchema] of Object.entries(schema.properties)) {
        if (field in params) {
          const value = params[field];
          const expectedType = (fieldSchema as any).type;
          
          if (expectedType === 'string' && typeof value !== 'string') {
            return false;
          }
          if (expectedType === 'number' && typeof value !== 'number') {
            return false;
          }
          if (expectedType === 'boolean' && typeof value !== 'boolean') {
            return false;
          }
          if (expectedType === 'array' && !Array.isArray(value)) {
            return false;
          }
          if (expectedType === 'object' && (typeof value !== 'object' || value === null || Array.isArray(value))) {
            return false;
          }
        }
      }
    }

    return true;
  }

  /**
   * Lists all available tools with their schemas
   */
  public listTools(): ToolSchema[] {
    return Array.from(this.tools.values()).map(tool => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema || {
        type: 'object',
        properties: {},
        required: [],
      },
    }));
  }

  /**
   * Checks if a tool is registered
   */
  public hasTool(toolName: string): boolean {
    return this.tools.has(toolName);
  }

  /**
   * Gets the number of registered tools
   */
  public getToolCount(): number {
    return this.tools.size;
  }

  /**
   * Clears all registered tools
   */
  public clearTools(): void {
    // Cleanup all tools
    for (const [name, tool] of this.tools) {
      if (tool.cleanup) {
        tool.cleanup().catch(error => {
          console.error(`Failed to cleanup tool ${name}:`, error);
        });
      }
    }
    
    this.tools.clear();
  }

  /**
   * Gets tool statistics
   */
  public getToolStats(): {
    totalTools: number;
    toolNames: string[];
    toolsWithSchemas: number;
  } {
    const tools = Array.from(this.tools.values());
    
    return {
      totalTools: tools.length,
      toolNames: tools.map(tool => tool.name),
      toolsWithSchemas: tools.filter(tool => tool.inputSchema).length,
    };
  }
}
