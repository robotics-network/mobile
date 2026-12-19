import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TABS, navigationMode } from '../src/lib/tabs.ts';
import { parseMessage } from '../src/lib/bridge.ts';

function mode(view: string, hidden: string[] = [], width = 390) {
  const nav = parseMessage(JSON.stringify({ type: 'nav', view, hidden }));
  assert.ok(nav?.type === 'nav');
  return navigationMode(nav, width);
}

test('Chat, Home and Notifications only after the website hands navigation to the app', () => {
  assert.deepEqual(TABS.map(t => t.view), ['chat','home','notifications']);
  assert.equal(navigationMode(null, 390).home, false);
  assert.equal(mode('events').home, true);
  assert.equal(mode('events', [], 901).home, false);
  assert.equal(mode('chat', ['home']).home, false);
  assert.equal(mode('chat').home, true);
});

test('Android uses the page Back action from deep links, Ask and chat, with normal system behavior at Home', () => {
  for (const page of ['event','events','answer','menu','chat','messages']) assert.equal(mode(page).pageBack, true);
  assert.equal(mode('chat',['home']).pageBack, true);
  assert.equal(mode('home').pageBack, false);
  assert.equal(navigationMode(null, 390).pageBack, false);
});
