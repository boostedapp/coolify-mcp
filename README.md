# Coolify MCP Server

A Model Context Protocol (MCP) server that enables Claude to manage your Coolify projects, applications, and deployments. Works on **all platforms** - macOS, Windows, Linux - with Claude Desktop, Claude Code CLI, and any MCP-compatible client.

## Features

### Project Management
- List all projects
- Create new projects
- Get project details
- Delete projects

### Application Management
- List applications in a project
- Create new applications
- Update application configurations
- Deploy applications
- Stop/restart applications
- Delete applications

### Deployment Operations
- Trigger deployments (normal or forced)
- Get deployment logs
- Monitor deployment status

### Environment Variables
- List environment variables
- Create new environment variables
- Update existing variables
- Delete variables
- Configure build-time and preview settings

### Domain & Server Management
- Update application domains (FQDN)
- List all servers
- Get server resource usage
- Health check for Coolify API

## Prerequisites

- **Node.js** 18 or higher
- A running **Coolify** instance
- **Coolify API token** (generate from Settings > API Tokens in your Coolify dashboard)

## Installation

### 1. Clone or Download

```bash
git clone https://github.com/boostedapp/coolify-mcp.git
cd coolify-mcp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Build the Server

```bash
npm run build
```

### 4. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your Coolify credentials:

```env
COOLIFY_URL=https://your-coolify-instance.com
COOLIFY_API_TOKEN=your-api-token-here
```

## Configuration

The MCP server needs to be configured in your Claude client. Choose the configuration for your platform:

### Claude Desktop - macOS

Edit: `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "coolify": {
      "command": "node",
      "args": [
        "/absolute/path/to/coolify-mcp/build/index.js"
      ],
      "env": {
        "COOLIFY_URL": "https://your-coolify-instance.com",
        "COOLIFY_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

### Claude Desktop - Windows

Edit: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "coolify": {
      "command": "node",
      "args": [
        "C:\\absolute\\path\\to\\coolify-mcp\\build\\index.js"
      ],
      "env": {
        "COOLIFY_URL": "https://your-coolify-instance.com",
        "COOLIFY_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

### Claude Desktop - Linux

Edit: `~/.config/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "coolify": {
      "command": "node",
      "args": [
        "/absolute/path/to/coolify-mcp/build/index.js"
      ],
      "env": {
        "COOLIFY_URL": "https://your-coolify-instance.com",
        "COOLIFY_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

### Claude Code (CLI)

Edit: `~/.config/claude-code/config.json` (Linux/macOS) or `%APPDATA%\claude-code\config.json` (Windows)

```json
{
  "mcpServers": {
    "coolify": {
      "command": "node",
      "args": [
        "/absolute/path/to/coolify-mcp/build/index.js"
      ],
      "env": {
        "COOLIFY_URL": "https://your-coolify-instance.com",
        "COOLIFY_API_TOKEN": "your-api-token-here"
      }
    }
  }
}
```

**Important Notes:**
- Replace `/absolute/path/to/coolify-mcp` with the actual path where you installed this server
- Use absolute paths, not relative paths
- On Windows, use double backslashes (`\\`) in paths
- Replace `COOLIFY_URL` and `COOLIFY_API_TOKEN` with your actual values

## Getting Your Coolify API Token

1. Log into your Coolify dashboard
2. Go to **Settings** (or your profile menu)
3. Navigate to **API Tokens**
4. Click **Create New Token**
5. Give it a descriptive name (e.g., "Claude MCP Server")
6. Copy the generated token
7. Use this token in your configuration

## Usage Examples

Once configured, you can ask Claude to manage your Coolify infrastructure:

### List Projects
```
"Show me all my Coolify projects"
```

### Create a New Application
```
"Create a new application called 'my-api' in project abc-123 with the Git repository https://github.com/user/my-api"
```

### Deploy an Application
```
"Deploy the application with UUID xyz-789"
```

### Check Deployment Logs
```
"Show me the logs for deployment def-456"
```

### Manage Environment Variables
```
"Add an environment variable DATABASE_URL=postgres://... to application xyz-789"
```

### Update Domain
```
"Update the domain for application xyz-789 to api.myapp.com"
```

### Check Server Resources
```
"Show me the resource usage for server abc-123"
```

## Available Tools

The MCP server exposes 21 tools to Claude:

| Tool | Description |
|------|-------------|
| `list_projects` | List all Coolify projects |
| `get_project` | Get details of a specific project |
| `create_project` | Create a new project |
| `delete_project` | Delete a project |
| `list_applications` | List applications in a project |
| `get_application` | Get application details |
| `create_application` | Create a new application |
| `update_application` | Update application configuration |
| `delete_application` | Delete an application |
| `deploy_application` | Deploy an application |
| `get_deployment_logs` | Get deployment logs |
| `stop_application` | Stop a running application |
| `restart_application` | Restart an application |
| `list_environment_variables` | List environment variables |
| `create_environment_variable` | Create a new environment variable |
| `update_environment_variable` | Update an environment variable |
| `delete_environment_variable` | Delete an environment variable |
| `update_domain` | Update application domain (FQDN) |
| `list_servers` | List all servers |
| `get_server_resources` | Get server resource usage |
| `health_check` | Check Coolify API health |

## Troubleshooting

### Server Won't Start

1. **Check Node.js version**: Make sure you have Node.js 18 or higher
   ```bash
   node --version
   ```

2. **Verify build**: Make sure the TypeScript code is compiled
   ```bash
   npm run build
   ```

3. **Check environment variables**: Ensure `COOLIFY_URL` and `COOLIFY_API_TOKEN` are set correctly

### Connection Issues

1. **Verify Coolify URL**: Make sure your Coolify instance is accessible
   ```bash
   curl https://your-coolify-instance.com/api/v1/health
   ```

2. **Check API token**: Verify your token is valid and hasn't expired

3. **Firewall**: Ensure your firewall allows outbound connections to your Coolify instance

### Claude Can't See the Tools

1. **Restart Claude**: After editing the config file, completely restart Claude (quit and reopen)

2. **Check config file location**: Make sure you edited the correct config file for your platform

3. **Validate JSON**: Ensure your config file is valid JSON (no trailing commas, proper quotes)

4. **Check paths**: Verify all paths in the config are absolute and correct

### Permission Errors

On Linux/macOS, make sure the built file is executable:

```bash
chmod +x build/index.js
```

## Development

### Watch Mode

For development, you can run TypeScript in watch mode:

```bash
npm run watch
```

This will automatically rebuild when you make changes to the source code.

### Project Structure

```
coolify-mcp/
├── src/
│   ├── index.ts              # Main MCP server
│   └── coolify-client.ts     # Coolify API client
├── build/                     # Compiled JavaScript (generated)
├── config-examples/           # Platform-specific config examples
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Support

For issues and questions:
- Check the [Troubleshooting](#troubleshooting) section
- Review the [Coolify API documentation](https://coolify.io/docs/api)
- Open an issue on GitHub

## Credits

Built with the [Model Context Protocol SDK](https://github.com/modelcontextprotocol) by Anthropic.
