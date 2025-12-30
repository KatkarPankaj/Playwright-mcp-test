import { test, expect } from '@playwright/test';
import { MpcClient } from './mcp.client';

// NOTE: Ensure the MCP server is running (npm run mcp:dev) before running this test.

test('mcp server simple flow', async () => {
  const client = new MpcClient();
  await client.connect();
  await client.call('launch');
  const create = await client.call('newPage');
  const pageId = create.pageId;
  await client.call('goto', { pageId, url: 'https://example.com' });
  const text = await client.call('textContent', { pageId, selector: 'h1' });
  expect(text).toMatch(/Example Domain/);
  const shot = await client.call('screenshot', { pageId, options: { fullPage: true } });
  expect(shot.screenshot).toBeTruthy();
  await client.call('closePage', { pageId });
  await client.call('close');
  client.close();
});