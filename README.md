# Playwright – Mocking API Responses

A demo project showcasing two approaches to mocking API responses in Playwright tests:

1. **`page.route`** – intercepting requests at the browser network level (UI tests)
2. **`nock`** – intercepting HTTP requests at the Node.js level (API tests)

---

## Project Structure

```
playwright_mock_data/
├── src/
│   └── mocks/
│       └── user.json          # Mock user data
├── tests/
│   ├── mock-ui-api-response.spec.ts   # UI tests using page.route
│   └── mock-api-api-response.spec.ts  # API tests using nock
├── playwright.config.ts
└── package.json
```

---

## Installation

```bash
npm install
npx playwright install
```

---

## Running Tests

```bash
# All tests
npx playwright test

# UI tests only (page.route)
npx playwright test mock-ui-api-response

# API tests only (nock)
npx playwright test mock-api-api-response

# HTML report
npx playwright show-report
```

---

## Method 1 – `page.route` (UI mocking)

`page.route` is a built-in Playwright mechanism that intercepts any request made by the browser and returns a custom response.

### Full mock

Replace the API response entirely with your own data:

```typescript
await page.route(`${API_URL}/users/1`, async (route) => {
  await route.fulfill({ json: user });
});
```

### Partial mock (modifying a real response)

Fetch the real response, then override selected fields:

```typescript
await page.route(`${API_URL}/users/1`, async (route) => {
  const response = await route.fetch();
  const json = await response.json();
  json.name = 'ALE_JESTEM_FAJNY_USERNAME_MOCK';
  await route.fulfill({ response, json });
});
```

### Adding an item to a list

Fetch the real list from the API and append a custom object:

```typescript
await page.route(`${API_URL}/users`, async (route) => {
  const response = await route.fetch();
  const users = await response.json();
  users.push(user);
  await route.fulfill({ response, json: users });
});
```

### Mocking a POST request

Intercept and override the response only for POST requests:

```typescript
await page.route(`${API_URL}/users`, async (route) => {
  if (route.request().method() !== 'POST') return route.continue();
  const requestBody = await route.request().postDataJSON();
  requestBody.name = 'HACKER!';
  await route.fulfill({
    status: 202,
    json: { id: 19999, ...requestBody },
  });
});
```

---

## Method 2 – `nock` (API mocking)

`nock` works at the Node.js level and intercepts HTTP requests before they reach the network. It is ideal for testing API logic using the `request` fixture without launching a browser.

### Installation

```bash
npm install --save-dev nock
```

### Example

```typescript
import nock from 'nock';
import user from '@mocks/user.json';

const API_URL = 'https://jsonplaceholder.typicode.com';

test('Mock GET /user/:id', async ({ request }) => {
  nock(API_URL).get('/users/1').reply(200, user);

  const response = await request.get(`${API_URL}/users/1`);
  const body = await response.json();
  expect(body.name).toBe('Janek Zmokowski');
});
```

---

## Comparison

| Feature | `page.route` | `nock` |
|---|---|---|
| Interception level | Browser (network) | Node.js (HTTP) |
| Test type | UI (`page`) | API (`request`) |
| Requires browser | Yes | No |
| Modify real response | Yes (`route.fetch()`) | No (stub only) |
| Setup | Built-in | `npm install nock` |

---

## Mock Data

[src/mocks/user.json](src/mocks/user.json) contains the sample user object used across all tests.

---

## Tech Stack

- [Playwright](https://playwright.dev/) `^1.58`
- [nock](https://github.com/nock/nock) `^14`
- TypeScript
- Node.js

---

Ready to level up your testing game? Let's mock! 🎯

Created with 🧉 by [@bkita](https://github.com/bkita) x [@akademiaqa](https://github.com/akademiaqa)
