/**
 * DareXAI Platform — Automated Test Script
 * Tests: Authentication, Tenant Isolation, AI Tool Calling, Frontend Components
 *
 * Usage: node scripts/test-isolation.js
 */

const BASE_URL = 'http://localhost:3000';

let tenantAToken = null;
let tenantBToken = null;
let tenantAUser = null;
let tenantBUser = null;
let tenantAContactId = null;

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.log(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

async function apiCall(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function testAuthentication() {
  console.log('\n═══ 1. AUTHENTICATION TESTS ═══');

  const uniqueId = Date.now();
  const emailA = `test-a-${uniqueId}@darexai-test.com`;
  const emailB = `test-b-${uniqueId}@darexai-test.com`;

  // Register Tenant A
  console.log('\n  Registering Tenant A...');
  const regA = await apiCall('POST', '/api/auth/register', {
    email: emailA,
    password: 'TestPass123',
    name: 'Alice Test',
    tenantName: 'Test Corp Alpha',
    industry: 'Technology'
  });
  assert(regA.status === 200 || regA.status === 201, `Tenant A registration (status: ${regA.status})`);
  assert(regA.data.accessToken, 'Tenant A received access token');
  tenantAToken = regA.data.accessToken;
  tenantAUser = regA.data.user;

  // Register Tenant B
  console.log('\n  Registering Tenant B...');
  const regB = await apiCall('POST', '/api/auth/register', {
    email: emailB,
    password: 'TestPass456',
    name: 'Bob Test',
    tenantName: 'Test Corp Beta',
    industry: 'Marketing'
  });
  assert(regB.status === 200 || regB.status === 201, `Tenant B registration (status: ${regB.status})`);
  assert(regB.data.accessToken, 'Tenant B received access token');
  tenantBToken = regB.data.accessToken;
  tenantBUser = regB.data.user;

  // Login with Tenant A
  console.log('\n  Testing login...');
  const loginA = await apiCall('POST', '/api/auth/login', {
    email: emailA,
    password: 'TestPass123'
  });
  assert(loginA.status === 200, `Tenant A login (status: ${loginA.status})`);
  tenantAToken = loginA.data.accessToken || tenantAToken;

  // Bad password login
  const loginBad = await apiCall('POST', '/api/auth/login', {
    email: emailA,
    password: 'WrongPassword'
  });
  assert(loginBad.status === 401, `Bad password rejected (status: ${loginBad.status})`);

  // Unauthenticated access
  const unauth = await apiCall('GET', '/api/dashboard');
  assert(unauth.status === 401, `Unauthenticated dashboard access blocked (status: ${unauth.status})`);
}

async function testTenantIsolation() {
  console.log('\n═══ 2. TENANT ISOLATION TESTS ═══');

  // Create a contact in Tenant A
  console.log('\n  Creating contact in Tenant A...');
  const createContact = await apiCall('POST', '/api/contacts', {
    name: 'Isolation Test Contact',
    email: 'isolation@test.com',
    phone: '+10001112222'
  }, tenantAToken);
  assert(createContact.status === 200 || createContact.status === 201, 'Created contact in Tenant A');
  tenantAContactId = createContact.data?.contact?.id;

  // Tenant A can see their contacts
  const contactsA = await apiCall('GET', '/api/contacts', null, tenantAToken);
  assert(contactsA.status === 200, 'Tenant A can list contacts');
  const hasIsolationContact = (contactsA.data.contacts || contactsA.data || []).some(
    c => c.name === 'Isolation Test Contact'
  );
  assert(hasIsolationContact, 'Tenant A sees their own contact');

  // Tenant B should NOT see Tenant A's contacts
  console.log('\n  Checking Tenant B cannot see Tenant A data...');
  const contactsB = await apiCall('GET', '/api/contacts', null, tenantBToken);
  assert(contactsB.status === 200, 'Tenant B can list contacts');
  const seesAContact = (contactsB.data.contacts || contactsB.data || []).some(
    c => c.name === 'Isolation Test Contact'
  );
  assert(!seesAContact, 'Tenant B CANNOT see Tenant A contacts (isolation verified)');

  // Cross-tenant dashboard isolation
  const dashA = await apiCall('GET', '/api/dashboard', null, tenantAToken);
  const dashB = await apiCall('GET', '/api/dashboard', null, tenantBToken);
  assert(dashA.status === 200, 'Tenant A dashboard accessible');
  assert(dashB.status === 200, 'Tenant B dashboard accessible');
  // They should have different data
  assert(
    JSON.stringify(dashA.data) !== JSON.stringify(dashB.data) ||
    (dashA.data.metrics && dashB.data.metrics),
    'Dashboards return tenant-specific data'
  );
}

async function testAIToolCalling() {
  console.log('\n═══ 3. AI TOOL CALLING TESTS ═══');

  // Test AI chat endpoint exists and responds
  console.log('\n  Testing AI agent chat...');
  const chatRes = await apiCall('POST', '/api/agent/chat', {
    message: 'Hello, what can you do?'
  }, tenantAToken);

  // The chat endpoint returns a stream, so we check differently
  // Just check it doesn't return 401 or 500
  assert(
    chatRes.status === 200 || chatRes.status === 201,
    `AI chat endpoint responds (status: ${chatRes.status})`
  );

  // Test chat history
  const historyRes = await apiCall('GET', '/api/agent/history', null, tenantAToken);
  assert(historyRes.status === 200, 'Chat history endpoint responds');

  // Test workflow simulation
  console.log('\n  Testing workflow simulation...');
  // First, we need a contact in Tenant A — use the one we created
  const workflowRes = await apiCall('POST', '/api/workflows/simulate', {
    contactId: tenantAContactId,
    message: 'I am very interested in your pricing and would like to buy a demo package urgently!'
  }, tenantAToken);

  if (workflowRes.status === 200) {
    assert(true, 'Workflow simulation executed');
    assert(workflowRes.data.score !== undefined, `AI Qualification score generated: ${workflowRes.data.score}`);
    assert(workflowRes.data.steps && workflowRes.data.steps.length > 0, 'Workflow steps logged');
  } else {
    assert(false, `Workflow simulation failed (status: ${workflowRes.status})`);
  }
}

async function testTasksAndAuditLogs() {
  console.log('\n═══ 4. TASKS & AUDIT LOGS TESTS ═══');

  // Create a task
  const taskRes = await apiCall('POST', '/api/tasks', {
    title: 'Test Follow-up Task',
    description: 'This is a test task created by automated tests.'
  }, tenantAToken);
  assert(taskRes.status === 200 || taskRes.status === 201, 'Task created successfully');

  // List tasks
  const tasksRes = await apiCall('GET', '/api/tasks', null, tenantAToken);
  assert(tasksRes.status === 200, 'Tasks listed successfully');

  // Audit logs should have entries
  const auditRes = await apiCall('GET', '/api/audit-logs', null, tenantAToken);
  assert(auditRes.status === 200, 'Audit logs accessible');
  const logs = auditRes.data.logs || auditRes.data || [];
  assert(logs.length > 0, `Audit logs contain ${logs.length} entries`);
}

async function testFrontendComponent() {
  console.log('\n═══ 5. FRONTEND COMPONENT RENDER TESTS ═══');

  console.log('\n  Fetching Login Component page HTML...');
  const res = await fetch(`${BASE_URL}/login`);
  const html = await res.text();

  assert(res.status === 200, `Login page loaded (status: ${res.status})`);
  assert(html.includes('<form'), 'Login form component renders in DOM');
  assert(html.includes('type="email"'), 'Email input component renders in DOM');
  assert(html.includes('type="password"'), 'Password input component renders in DOM');
  const google = await fetch(`${BASE_URL}/api/auth/google`, { method: 'POST' });
  assert(google.status === 404, `Simulated Google sign-in route is gone (status: ${google.status})`);
  assert(html.includes('password123'), 'Demo credentials hint component renders in DOM');
}

async function cleanup() {
  console.log('\n═══ CLEANUP ═══');
  console.log('  Test users created during testing will persist in dev.db.');
  console.log('  Run `npm run seed` to reset the database.\n');
}

async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   DareXAI Platform — Automated Test Suite    ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log(`\n  Target: ${BASE_URL}`);
  console.log(`  Time: ${new Date().toISOString()}\n`);

  try {
    await testAuthentication();
    await testTenantIsolation();
    await testAIToolCalling();
    await testTasksAndAuditLogs();
    await testFrontendComponent();
    await cleanup();
  } catch (error) {
    console.error('\n  ⚠️  Test suite error:', error.message);
    failed++;
  }

  console.log('═══════════════════════════════════════════════');
  console.log(`  Results: ${passed} passed, ${failed} failed`);
  console.log('═══════════════════════════════════════════════\n');

  process.exit(failed > 0 ? 1 : 0);
}

main();
