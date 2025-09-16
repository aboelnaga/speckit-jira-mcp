#!/usr/bin/env node

import { JiraClient } from '../JiraClient';
import { JiraCredentials } from '../types/JiraConfig';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

function printUsage(): void {
  console.log(`
Jira Client CLI

Usage:
  jira-client get <issue-key> [options]     Get issue by key
  jira-client search <jql> [options]        Search issues with JQL
  jira-client --help                        Show this help
  jira-client --version                     Show version

Options:
  --fields <fields>                         Comma-separated list of fields to include
  --expand <fields>                         Comma-separated list of fields to expand
  --start-at <number>                       Starting index for search (default: 0)
  --max-results <number>                    Maximum results for search (default: 50)
  --format <format>                         Output format: json, table (default: json)

Environment Variables:
  JIRA_BASE_URL                             Jira instance URL
  JIRA_USERNAME                             Username or email
  JIRA_API_TOKEN                            API token
  JIRA_TIMEOUT                              Request timeout in ms (default: 10000)
  JIRA_MAX_RETRIES                          Max retry attempts (default: 3)

Examples:
  jira-client get PROJ-123
  jira-client get PROJ-123 --fields key,summary,status
  jira-client search "project = PROJ AND status = 'To Do'"
  jira-client search "assignee = currentUser()" --max-results 10
`);
}

function printVersion(): void {
  console.log('1.0.0');
}

function parseFields(fieldsStr: string): string[] {
  return fieldsStr.split(',').map(f => f.trim()).filter(f => f.length > 0);
}

function createJiraClient(): JiraClient {
  const baseUrl = process.env.JIRA_BASE_URL;
  const username = process.env.JIRA_USERNAME;
  const apiToken = process.env.JIRA_API_TOKEN;

  if (!baseUrl || !username || !apiToken) {
    console.error('Error: Missing required environment variables');
    console.error('Please set JIRA_BASE_URL, JIRA_USERNAME, and JIRA_API_TOKEN');
    process.exit(1);
  }

  const credentials: JiraCredentials = {
    baseUrl,
    username,
    apiToken,
    timeout: parseInt(process.env.JIRA_TIMEOUT || '10000'),
    maxRetries: parseInt(process.env.JIRA_MAX_RETRIES || '3'),
  };

  return new JiraClient(credentials);
}

function formatIssue(issue: any, format: string = 'json'): void {
  if (format === 'json') {
    console.log(JSON.stringify(issue, null, 2));
  } else if (format === 'table') {
    console.log(`Key: ${issue.key}`);
    console.log(`Summary: ${issue.summary}`);
    console.log(`Status: ${issue.status.name}`);
    console.log(`Assignee: ${issue.assignee?.displayName || 'Unassigned'}`);
    console.log(`Reporter: ${issue.reporter.displayName}`);
    console.log(`Created: ${issue.created.toISOString()}`);
    console.log(`Updated: ${issue.updated.toISOString()}`);
  }
}

function formatSearchResult(result: any, format: string = 'json'): void {
  if (format === 'json') {
    console.log(JSON.stringify(result, null, 2));
  } else if (format === 'table') {
    console.log(`Found ${result.total} issues:`);
    console.log('');
    result.issues.forEach((issue: any) => {
      console.log(`${issue.key}: ${issue.summary} (${issue.status.name})`);
    });
  }
}

async function handleGetCommand(args: string[]): Promise<void> {
  const issueKey = args[0];
  if (!issueKey) {
    console.error('Error: Issue key is required');
    process.exit(1);
  }

  const options: any = {};
  let format = 'json';

  // Parse options
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--fields' && i + 1 < args.length) {
      options.fields = parseFields(args[++i]);
    } else if (arg === '--expand' && i + 1 < args.length) {
      options.expand = parseFields(args[++i]);
    } else if (arg === '--format' && i + 1 < args.length) {
      format = args[++i];
    }
  }

  try {
    const jiraClient = createJiraClient();
    const issue = await jiraClient.getIssue(issueKey, options);
    formatIssue(issue, format);
  } catch (error: any) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

async function handleSearchCommand(args: string[]): Promise<void> {
  const jql = args[0];
  if (!jql) {
    console.error('Error: JQL query is required');
    process.exit(1);
  }

  const options: any = {
    jql,
  };
  let format = 'json';

  // Parse options
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--fields' && i + 1 < args.length) {
      options.fields = parseFields(args[++i]);
    } else if (arg === '--expand' && i + 1 < args.length) {
      options.expand = parseFields(args[++i]);
    } else if (arg === '--start-at' && i + 1 < args.length) {
      options.startAt = parseInt(args[++i]);
    } else if (arg === '--max-results' && i + 1 < args.length) {
      options.maxResults = parseInt(args[++i]);
    } else if (arg === '--format' && i + 1 < args.length) {
      format = args[++i];
    }
  }

  try {
    const jiraClient = createJiraClient();
    const result = await jiraClient.searchIssues(options);
    formatSearchResult(result, format);
  } catch (error: any) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === '--help') {
    printUsage();
    return;
  }

  if (args[0] === '--version') {
    printVersion();
    return;
  }

  const command = args[0];
  const commandArgs = args.slice(1);

  switch (command) {
    case 'get':
      await handleGetCommand(commandArgs);
      break;
    case 'search':
      await handleSearchCommand(commandArgs);
      break;
    default:
      console.error(`Error: Unknown command '${command}'`);
      printUsage();
      process.exit(1);
  }
}

// Run the CLI
if (require.main === module) {
  main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}