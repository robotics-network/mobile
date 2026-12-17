import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classify, fromDeepLink, isAppPage, isOurs, networkUrl, slugOf, viewOf } from '../src/lib/links.ts';

const R = 'robotics.network';

test('our hosts stay in the app, other sites open in the in-app browser', () => {
  assert.equal(classify('https://austin.robotics.network/app#events', R), 'stay');
  assert.equal(classify('https://robotics.network/terms', R), 'stay');
  assert.equal(classify('https://research.robotics.network/x', R), 'stay');
  assert.equal(classify('https://github.com/x', R), 'browser');
  assert.equal(classify('http://example.com', R), 'browser');
  assert.equal(classify('mailto:a@b.co', R), 'system');
  assert.equal(classify('tel:+15125550100', R), 'system');
  assert.equal(classify('about:blank', R), 'stay');
  assert.equal(classify('blob:https://austin.robotics.network/1', R), 'stay');
});

test('look-alike hosts and plain http are not ours', () => {
  assert.equal(isOurs('https://robotics.network.evil.com/app', R), false);
  assert.equal(isOurs('https://evilrobotics.network/app', R), false);
  assert.equal(isOurs('http://austin.robotics.network/app', R), false);
  assert.equal(isOurs('https://austinrobotics.org/app', R, ['austinrobotics.org']), true);
});

test('network slug, view and app page', () => {
  assert.equal(slugOf('https://austin.robotics.network/app', R), 'austin');
  assert.equal(slugOf('https://robotics.network/', R), null);
  assert.equal(slugOf('https://research.robotics.network/', R), null);
  assert.equal(slugOf('https://a.b.robotics.network/', R), null);
  assert.equal(viewOf('https://austin.robotics.network/app#event/42'), 'event');
  assert.equal(viewOf('https://austin.robotics.network/app'), 'home');
  assert.equal(isAppPage('https://austin.robotics.network/app#chat'), true);
  assert.equal(isAppPage('https://austin.robotics.network/application'), false);
  assert.equal(networkUrl(R, 'austin', 'events'), 'https://austin.robotics.network/app#events');
});

test('deep links', () => {
  const S = 'roboticsnetwork';
  assert.equal(fromDeepLink('https://austin.robotics.network/app#events', R, S), 'https://austin.robotics.network/app#events');
  assert.equal(fromDeepLink('https://evil.com/app', R, S), null);
  assert.equal(fromDeepLink('roboticsnetwork://austin/app#events', R, S), 'https://austin.robotics.network/app#events');
  assert.equal(fromDeepLink('roboticsnetwork://austin', R, S), 'https://austin.robotics.network/app');
  assert.equal(fromDeepLink('roboticsnetwork://open?url=' + encodeURIComponent('https://austin.robotics.network/p/1'), R, S), 'https://austin.robotics.network/p/1');
  assert.equal(fromDeepLink('roboticsnetwork://open?url=' + encodeURIComponent('https://evil.com/'), R, S), null);
  assert.equal(fromDeepLink('roboticsnetwork://evil.com@x/app', R, S), null);
  assert.equal(fromDeepLink('/app', R, S), null);
});
