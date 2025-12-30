import WebSocket, { WebSocketServer } from 'ws';
import { chromium, Browser, Page } from 'playwright';

type RpcMessage = {
  id?: number | string;
  method: string;
  params?: any;
};

const wss = new WebSocketServer({ port: 8888 });
console.log('MCP server starting on ws://localhost:8888');

let browser: Browser | null = null;
const pages = new Map<string, Page>();

async function ensureBrowser() {
  if (!browser) {
    browser = await chromium.launch({ args: ['--no-sandbox'] });
  }
  return browser;
}

wss.on('connection', (ws) => {
  console.log('client connected');

  ws.on('message', async (data) => {
    let msg: RpcMessage;
    try {
      msg = JSON.parse(data.toString());
    } catch (e) {
      ws.send(JSON.stringify({ error: 'invalid json' }));
      return;
    }

    const id = msg.id;

    try {
      let result: any;
      if (msg.method === 'launch') {
        await ensureBrowser();
        result = { status: 'launched' };
      } else if (msg.method === 'newPage') {
        const b = await ensureBrowser();
        const context = await b.newContext();
        const page = await context.newPage();
        const pid = 'p_' + Math.random().toString(36).slice(2, 9);
        pages.set(pid, page);
        result = { pageId: pid };
      } else if (msg.method === 'goto') {
        const { pageId, url, options } = msg.params || {};
        const page = pages.get(pageId);
        if (!page) throw new Error('page not found');
        await page.goto(url, options);
        result = { status: 'ok' };
      } else if (msg.method === 'click') {
        const { pageId, selector, options } = msg.params || {};
        const page = pages.get(pageId);
        if (!page) throw new Error('page not found');
        await page.click(selector, options);
        result = { status: 'ok' };
      } else if (msg.method === 'fill') {
        const { pageId, selector, value, options } = msg.params || {};
        const page = pages.get(pageId);
        if (!page) throw new Error('page not found');
        await page.fill(selector, value, options);
        result = { status: 'ok' };
      } else if (msg.method === 'textContent') {
        const { pageId, selector } = msg.params || {};
        const page = pages.get(pageId);
        if (!page) throw new Error('page not found');
        result = await page.textContent(selector);
      } else if (msg.method === 'screenshot') {
        const { pageId, options } = msg.params || {};
        const page = pages.get(pageId);
        if (!page) throw new Error('page not found');
        const buf = await page.screenshot(options);
        result = { screenshot: buf.toString('base64') };
      } else if (msg.method === 'closePage') {
        const { pageId } = msg.params || {};
        const page = pages.get(pageId);
        if (page) {
          await page.close();
          pages.delete(pageId);
        }
        result = { status: 'ok' };
      } else if (msg.method === 'close') {
        for (const p of pages.values()) {
          try { await p.close(); } catch (e) {}
        }
        pages.clear();
        if (browser) {
          await browser.close();
          browser = null;
        }
        result = { status: 'closed' };
      } else {
        throw new Error('unknown method ' + msg.method);
      }

      ws.send(JSON.stringify({ id, result }));
    } catch (err: any) {
      ws.send(JSON.stringify({ id, error: err.message || String(err) }));
    }
  });

  ws.on('close', () => {
    console.log('client disconnected');
  });
});

process.on('SIGINT', async () => {
  console.log('shutting down');
  if (browser) await browser.close();
  wss.close();
  process.exit(0);
});