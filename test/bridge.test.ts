import assert from 'node:assert/strict';
import { test } from 'node:test';
import { homeScript, pageBackScript, goToView, injectedBefore, parseMessage, userAgentSuffix } from '../src/lib/bridge.ts';

test('nav messages are cleaned', () => {
  assert.deepEqual(parseMessage(JSON.stringify({ type: 'nav', view: 'events', dots: { chat: 1 }, hidden: ['asks', '<x>', 3] })),
    { type: 'nav', view: 'events', dots: { chat: true, messages: false }, hidden: ['asks'] });
  assert.equal((parseMessage(JSON.stringify({ type: 'nav', view: "x');alert(1)//" })) as any).view, 'home');
});

test('bad input is dropped', () => {
  assert.equal(parseMessage('not json'), null);
  assert.equal(parseMessage(JSON.stringify({ type: 'eval', code: '1' })), null);
  assert.equal(parseMessage('x'.repeat(5000)), null);
  assert.equal(parseMessage(JSON.stringify({ type: 'share', url: 'javascript:alert(1)' })), null);
  assert.deepEqual(parseMessage(JSON.stringify({ type: 'share', url: 'https://austin.robotics.network/p/1', title: 'Demo night' })),
    { type: 'share', url: 'https://austin.robotics.network/p/1', title: 'Demo night' });
});

test('scripts the app runs in the page only ever take safe view names', () => {
  assert.match(homeScript, /new Event\('rn-home'\)/);
  assert.match(pageBackScript, /new Event\('rn-back'\)/);
  assert.match(goToView('events'), /#events/);
  assert.match(goToView("x';alert(1)//"), /#home/);
  assert.match(injectedBefore('ios', '1.0.0'), /"bridge":1/);
  assert.match(userAgentSuffix('android', '1.2.0'), /^RoboticsNetworkApp\/1\.2\.0 \(android; bridge 1\)$/);
});
