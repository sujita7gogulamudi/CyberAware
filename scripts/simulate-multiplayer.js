import fetch from 'node-fetch';

const BASE = 'http://localhost:4000/api';

async function login(username, password) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Login failed for ${username}: ${data.message || JSON.stringify(data)}`);
  return data.token;
}

async function api(path, token, opts = {}) {
  const headers = opts.headers || {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

(async () => {
  try {
    console.log('Logging in attacker (user1)');
    const tokenA = await login('user1', 'test123');
    console.log('Logging in defender (user2)');
    const tokenD = await login('user2', 'test123');

    console.log('Fetching multiplayer scenarios');
    const scenarios = await api('/multiplayer/scenarios', tokenA);
    const support = scenarios.find(s => (s.name || '').toLowerCase().includes('support')) || scenarios[0];
    console.log('Using scenario:', support.name || support);

    console.log('Creating session as attacker');
    const create = await api('/multiplayer/sessions', tokenA, { method: 'POST', body: JSON.stringify({ scenarioId: support._id, role: 'Attacker' }) });
    const sessionId = create._id || create.id || create._doc?._id;
    console.log('Session created:', sessionId);

    console.log('Joining session as defender');
    const join = await api(`/multiplayer/sessions/${sessionId}/join`, tokenD, { method: 'POST' });
    console.log('Join result:', join._id ? 'joined' : join);

    // Attacker sends a benign message
    console.log('Attacker sends a benign chat message');
    await api(`/multiplayer/sessions/${sessionId}/actions`, tokenA, { method: 'POST', body: JSON.stringify({ actionType: 'chat_message', actionData: { text: 'Hello, this is support. Can you confirm your username?', isLink: false, displayName: 'Support Agent' } }) });

    // Attacker sends a malicious link
    console.log('Attacker sends a malicious link (isLink=true)');
    const maliciousLink = 'http://example.local/fake-login';
    await api(`/multiplayer/sessions/${sessionId}/actions`, tokenA, { method: 'POST', body: JSON.stringify({ actionType: 'chat_message', actionData: { text: 'Please click this verification link: ' + maliciousLink, isLink: true, displayName: 'Support Agent', link: maliciousLink } }) });

    // Attacker deploys AP and attempts intercept
    console.log('Attacker deploys fake AP');
    await api(`/multiplayer/sessions/${sessionId}/actions`, tokenA, { method: 'POST', body: JSON.stringify({ actionType: 'deploy_ap', actionData: { ssid: 'FreeWiFi_Google' } }) });

    console.log('Attacker attempts traffic interception');
    await api(`/multiplayer/sessions/${sessionId}/actions`, tokenA, { method: 'POST', body: JSON.stringify({ actionType: 'intercept_traffic', actionData: {} }) });

    // Defender investigates
    console.log('Defender investigates');
    await api(`/multiplayer/sessions/${sessionId}/actions`, tokenD, { method: 'POST', body: JSON.stringify({ actionType: 'investigate', actionData: {} }) });

    // Defender clicks the link (simulate user mistake)
    console.log('Defender clicks the malicious link');
    await api(`/multiplayer/sessions/${sessionId}/actions`, tokenD, { method: 'POST', body: JSON.stringify({ actionType: 'click_link', actionData: { link: maliciousLink } }) });

    // Defender requests verification then reports
    console.log('Defender requests verification');
    await api(`/multiplayer/sessions/${sessionId}/actions`, tokenD, { method: 'POST', body: JSON.stringify({ actionType: 'request_verification', actionData: {} }) });

    console.log('Defender reports the message');
    await api(`/multiplayer/sessions/${sessionId}/actions`, tokenD, { method: 'POST', body: JSON.stringify({ actionType: 'report', actionData: {} }) });

    // Fetch final session state
    console.log('Fetching final session state');
    const final = await api(`/multiplayer/sessions/${sessionId}`, tokenA);
    console.log('Final session state (recent actions):');
    const actions = final.participants.flatMap(p => (p.actions || []).map(a => ({ actor: p.userId.username || p.userId, type: a.type, data: a.data, ts: a.timestamp }))).slice(-30);
    console.log(JSON.stringify(actions, null, 2));

    console.log('Simulation complete');
  } catch (err) {
    console.error('Simulation error', err);
  }
})();
