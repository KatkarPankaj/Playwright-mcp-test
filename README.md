# Playwright MCP Server (TypeScript) with POM

This repo contains a minimal Playwright MCP (remote control) server implemented over WebSocket, plus a Page Object Model (POM) example and Playwright Test specs.

Quick start:

1. Install deps:
   npm install
2. Install Playwright browsers:
   npm run playwright:install
3. Start the MCP server (separate terminal):
   npm run mcp:dev
4. Run tests:
   npm test

Structure:
- `src/mcp-server` - the WebSocket MCP server
- `src/pom` - Page Object Model classes for tests
- `src/tests` - Playwright Test files (includes an example using the MCP client)

Docker & CI
- A `Dockerfile` and `.github/workflows/ci.yml` are included for CI and containerized runs.

Notes
- The `mcp.spec.ts` integration test expects the MCP server to be running beforehand.
- This is a prototype; add authentication, improved error handling, and session management for production use.