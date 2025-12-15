#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { CoolifyClient } from './coolify-client.js';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Validate required environment variables
const COOLIFY_URL = process.env.COOLIFY_URL;
const COOLIFY_API_TOKEN = process.env.COOLIFY_API_TOKEN;

if (!COOLIFY_URL || !COOLIFY_API_TOKEN) {
  console.error('Error: COOLIFY_URL and COOLIFY_API_TOKEN environment variables are required');
  process.exit(1);
}

// Initialize Coolify client
const coolify = new CoolifyClient({
  url: COOLIFY_URL,
  token: COOLIFY_API_TOKEN
});

// Define all available tools
const tools: Tool[] = [
  {
    name: 'list_projects',
    description: 'List all Coolify projects',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    }
  },
  {
    name: 'get_project',
    description: 'Get details of a specific project',
    inputSchema: {
      type: 'object',
      properties: {
        uuid: { type: 'string', description: 'Project UUID' }
      },
      required: ['uuid']
    }
  },
  {
    name: 'create_project',
    description: 'Create a new Coolify project',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Project name' },
        description: { type: 'string', description: 'Project description (optional)' }
      },
      required: ['name']
    }
  },
  {
    name: 'delete_project',
    description: 'Delete a Coolify project',
    inputSchema: {
      type: 'object',
      properties: {
        uuid: { type: 'string', description: 'Project UUID' }
      },
      required: ['uuid']
    }
  },
  {
    name: 'list_applications',
    description: 'List all applications in a project',
    inputSchema: {
      type: 'object',
      properties: {
        project_uuid: { type: 'string', description: 'Project UUID' }
      },
      required: ['project_uuid']
    }
  },
  {
    name: 'get_application',
    description: 'Get details of a specific application',
    inputSchema: {
      type: 'object',
      properties: {
        uuid: { type: 'string', description: 'Application UUID' }
      },
      required: ['uuid']
    }
  },
  {
    name: 'create_application',
    description: 'Create a new application in a project',
    inputSchema: {
      type: 'object',
      properties: {
        project_uuid: { type: 'string', description: 'Project UUID' },
        name: { type: 'string', description: 'Application name' },
        description: { type: 'string', description: 'Application description (optional)' },
        git_repository: { type: 'string', description: 'Git repository URL (optional)' },
        git_branch: { type: 'string', description: 'Git branch (optional, default: main)' }
      },
      required: ['project_uuid', 'name']
    }
  },
  {
    name: 'update_application',
    description: 'Update an application configuration',
    inputSchema: {
      type: 'object',
      properties: {
        uuid: { type: 'string', description: 'Application UUID' },
        name: { type: 'string', description: 'New name (optional)' },
        description: { type: 'string', description: 'New description (optional)' },
        git_repository: { type: 'string', description: 'New Git repository URL (optional)' },
        git_branch: { type: 'string', description: 'New Git branch (optional)' }
      },
      required: ['uuid']
    }
  },
  {
    name: 'delete_application',
    description: 'Delete an application',
    inputSchema: {
      type: 'object',
      properties: {
        uuid: { type: 'string', description: 'Application UUID' }
      },
      required: ['uuid']
    }
  },
  {
    name: 'deploy_application',
    description: 'Deploy an application',
    inputSchema: {
      type: 'object',
      properties: {
        uuid: { type: 'string', description: 'Application UUID' },
        force: { type: 'boolean', description: 'Force deployment (optional, default: false)' }
      },
      required: ['uuid']
    }
  },
  {
    name: 'get_deployment_logs',
    description: 'Get deployment logs for a specific deployment',
    inputSchema: {
      type: 'object',
      properties: {
        deployment_uuid: { type: 'string', description: 'Deployment UUID' }
      },
      required: ['deployment_uuid']
    }
  },
  {
    name: 'stop_application',
    description: 'Stop a running application',
    inputSchema: {
      type: 'object',
      properties: {
        uuid: { type: 'string', description: 'Application UUID' }
      },
      required: ['uuid']
    }
  },
  {
    name: 'restart_application',
    description: 'Restart an application',
    inputSchema: {
      type: 'object',
      properties: {
        uuid: { type: 'string', description: 'Application UUID' }
      },
      required: ['uuid']
    }
  },
  {
    name: 'list_environment_variables',
    description: 'List all environment variables for an application',
    inputSchema: {
      type: 'object',
      properties: {
        application_uuid: { type: 'string', description: 'Application UUID' }
      },
      required: ['application_uuid']
    }
  },
  {
    name: 'create_environment_variable',
    description: 'Create a new environment variable for an application',
    inputSchema: {
      type: 'object',
      properties: {
        application_uuid: { type: 'string', description: 'Application UUID' },
        key: { type: 'string', description: 'Environment variable key' },
        value: { type: 'string', description: 'Environment variable value' },
        is_preview: { type: 'boolean', description: 'Available in preview deployments (optional)' },
        is_build_time: { type: 'boolean', description: 'Available at build time (optional)' }
      },
      required: ['application_uuid', 'key', 'value']
    }
  },
  {
    name: 'update_environment_variable',
    description: 'Update an existing environment variable',
    inputSchema: {
      type: 'object',
      properties: {
        env_id: { type: 'number', description: 'Environment variable ID' },
        value: { type: 'string', description: 'New value' },
        is_preview: { type: 'boolean', description: 'Available in preview deployments (optional)' },
        is_build_time: { type: 'boolean', description: 'Available at build time (optional)' }
      },
      required: ['env_id', 'value']
    }
  },
  {
    name: 'delete_environment_variable',
    description: 'Delete an environment variable',
    inputSchema: {
      type: 'object',
      properties: {
        env_id: { type: 'number', description: 'Environment variable ID' }
      },
      required: ['env_id']
    }
  },
  {
    name: 'update_domain',
    description: 'Update the domain (FQDN) for an application',
    inputSchema: {
      type: 'object',
      properties: {
        uuid: { type: 'string', description: 'Application UUID' },
        fqdn: { type: 'string', description: 'Fully qualified domain name (e.g., app.example.com)' }
      },
      required: ['uuid', 'fqdn']
    }
  },
  {
    name: 'list_servers',
    description: 'List all servers in your Coolify instance',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    }
  },
  {
    name: 'get_server_resources',
    description: 'Get resource usage for a specific server',
    inputSchema: {
      type: 'object',
      properties: {
        server_uuid: { type: 'string', description: 'Server UUID' }
      },
      required: ['server_uuid']
    }
  },
  {
    name: 'health_check',
    description: 'Check if Coolify API is accessible',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    }
  }
];

// Create MCP server
const server = new Server(
  {
    name: 'coolify-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  // Ensure args is always defined
  const safeArgs = args ?? {};

  try {
    switch (name) {
      case 'list_projects': {
        const projects = await coolify.listProjects();
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(projects, null, 2)
          }]
        };
      }

      case 'get_project': {
        const project = await coolify.getProject(safeArgs.uuid as string);
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(project, null, 2)
          }]
        };
      }

      case 'create_project': {
        const project = await coolify.createProject(
          safeArgs.name as string,
          safeArgs.description as string | undefined
        );
        return {
          content: [{
            type: 'text',
            text: `Project created successfully:\n${JSON.stringify(project, null, 2)}`
          }]
        };
      }

      case 'delete_project': {
        await coolify.deleteProject(safeArgs.uuid as string);
        return {
          content: [{
            type: 'text',
            text: `Project ${safeArgs.uuid} deleted successfully`
          }]
        };
      }

      case 'list_applications': {
        const apps = await coolify.listApplications(safeArgs.project_uuid as string);
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(apps, null, 2)
          }]
        };
      }

      case 'get_application': {
        const app = await coolify.getApplication(safeArgs.uuid as string);
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(app, null, 2)
          }]
        };
      }

      case 'create_application': {
        const app = await coolify.createApplication(safeArgs.project_uuid as string, {
          name: safeArgs.name as string,
          description: safeArgs.description as string | undefined,
          git_repository: safeArgs.git_repository as string | undefined,
          git_branch: safeArgs.git_branch as string | undefined
        });
        return {
          content: [{
            type: 'text',
            text: `Application created successfully:\n${JSON.stringify(app, null, 2)}`
          }]
        };
      }

      case 'update_application': {
        const { uuid, ...updateData } = safeArgs;
        const app = await coolify.updateApplication(uuid as string, updateData);
        return {
          content: [{
            type: 'text',
            text: `Application updated successfully:\n${JSON.stringify(app, null, 2)}`
          }]
        };
      }

      case 'delete_application': {
        await coolify.deleteApplication(safeArgs.uuid as string);
        return {
          content: [{
            type: 'text',
            text: `Application ${safeArgs.uuid} deleted successfully`
          }]
        };
      }

      case 'deploy_application': {
        const result = await coolify.deployApplication(
          safeArgs.uuid as string,
          safeArgs.force as boolean | undefined
        );
        return {
          content: [{
            type: 'text',
            text: `Deployment started:\n${JSON.stringify(result, null, 2)}`
          }]
        };
      }

      case 'get_deployment_logs': {
        const logs = await coolify.getDeploymentLogs(safeArgs.deployment_uuid as string);
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(logs, null, 2)
          }]
        };
      }

      case 'stop_application': {
        await coolify.stopApplication(safeArgs.uuid as string);
        return {
          content: [{
            type: 'text',
            text: `Application ${safeArgs.uuid} stopped successfully`
          }]
        };
      }

      case 'restart_application': {
        await coolify.restartApplication(safeArgs.uuid as string);
        return {
          content: [{
            type: 'text',
            text: `Application ${safeArgs.uuid} restarted successfully`
          }]
        };
      }

      case 'list_environment_variables': {
        const envs = await coolify.listEnvironmentVariables(safeArgs.application_uuid as string);
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(envs, null, 2)
          }]
        };
      }

      case 'create_environment_variable': {
        const env = await coolify.createEnvironmentVariable(safeArgs.application_uuid as string, {
          key: safeArgs.key as string,
          value: safeArgs.value as string,
          is_preview: safeArgs.is_preview as boolean | undefined,
          is_build_time: safeArgs.is_build_time as boolean | undefined
        });
        return {
          content: [{
            type: 'text',
            text: `Environment variable created:\n${JSON.stringify(env, null, 2)}`
          }]
        };
      }

      case 'update_environment_variable': {
        const env = await coolify.updateEnvironmentVariable(safeArgs.env_id as number, {
          value: safeArgs.value as string,
          is_preview: safeArgs.is_preview as boolean | undefined,
          is_build_time: safeArgs.is_build_time as boolean | undefined
        });
        return {
          content: [{
            type: 'text',
            text: `Environment variable updated:\n${JSON.stringify(env, null, 2)}`
          }]
        };
      }

      case 'delete_environment_variable': {
        await coolify.deleteEnvironmentVariable(safeArgs.env_id as number);
        return {
          content: [{
            type: 'text',
            text: `Environment variable ${safeArgs.env_id} deleted successfully`
          }]
        };
      }

      case 'update_domain': {
        const app = await coolify.updateDomain(safeArgs.uuid as string, safeArgs.fqdn as string);
        return {
          content: [{
            type: 'text',
            text: `Domain updated successfully:\n${JSON.stringify(app, null, 2)}`
          }]
        };
      }

      case 'list_servers': {
        const servers = await coolify.listServers();
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(servers, null, 2)
          }]
        };
      }

      case 'get_server_resources': {
        const resources = await coolify.getServerResources(safeArgs.server_uuid as string);
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(resources, null, 2)
          }]
        };
      }

      case 'health_check': {
        const isHealthy = await coolify.healthCheck();
        return {
          content: [{
            type: 'text',
            text: isHealthy ? 'Coolify API is healthy ✓' : 'Coolify API is unreachable ✗'
          }]
        };
      }

      default:
        return {
          content: [{
            type: 'text',
            text: `Unknown tool: ${name}`
          }],
          isError: true
        };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [{
        type: 'text',
        text: `Error executing ${name}: ${errorMessage}`
      }],
      isError: true
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Coolify MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
