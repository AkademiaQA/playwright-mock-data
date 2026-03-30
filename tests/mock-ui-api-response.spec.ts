import { test, expect } from '@playwright/test';
import user from '@mocks/user.json';

const UI_URL = 'https://jsonplaceholder-ui.up.railway.app';
const API_URL = 'https://jsonplaceholder.typicode.com';

test('Mock GET /user/:id', async ({ page }) => {
  // przechwycenie requestu i zwrócenie mockowanych danych
  await page.route(`${API_URL}/users/1`, async (route) => {
    // zwrócenie mockowanych danych
    await route.fulfill({ json: user });
  });

  await page.goto(`${UI_URL}/users`);
  await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();
  await page.getByTestId('tab-getById').click();
  await page.getByTestId('btn-get-by-id').click();
  await expect(page.getByTestId('response-panel').getByText('https://jsonplaceholder.')).toBeVisible();
});

test('Partial Mock GET /user/:id', async ({ page }) => {
  // przechwycenie requestu i zwrócenie mockowanych danych
  await page.route(`${API_URL}/users/1`, async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    json.name = 'ALE_JESTEM_FAJNY_USERNAME_MOCK';

    // zwrócenie mockowanych danych
    await route.fulfill({ response, json });
  });

  await page.goto(`${UI_URL}/users`);
  await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();
  await page.getByTestId('tab-getById').click();
  await page.getByTestId('btn-get-by-id').click();
  await expect(page.getByTestId('response-panel').getByText('https://jsonplaceholder.')).toBeVisible();
});

test('Add object to response GET /user', async ({ page }) => {
  // przechwycenie requestu i zwrócenie mockowanych danych
  await page.route(`${API_URL}/users`, async (route) => {
    const response = await route.fetch();
    const users = await response.json();
    users.push(user);

    // zwrócenie mockowanych danych
    await route.fulfill({ response, json: users });
    // await route.fulfill({ json: users });
    // await route.fulfill({ status: 500, json: { message: 'Internal Server Error' } });
  });

  await page.goto(UI_URL);
  await expect(page.getByRole('link', { name: '👤 Users 10', exact: true })).toBeVisible();
  await page.getByRole('link', { name: '👤 Users 10', exact: true }).click();
  await expect(page.getByTestId('btn-get-all')).toBeVisible();
  await page.getByTestId('btn-get-all').click();
  await expect(page.getByText('items returned')).toBeVisible();
});

test('Mock POST /users', async ({ page }) => {
  await page.route(`${API_URL}/users`, async (route) => {
    // upewniamy się że to POST, nie GET
    if (route.request().method() !== 'POST') return route.continue();
    const requestBody = await route.request().postDataJSON();
    console.log('Wysłane dane:', requestBody);

    requestBody.name = 'HACKER!';
    await route.fulfill({
      status: 202,
      json: { id: 19999, ...requestBody },
    });
  });

  await page.goto(`${UI_URL}/users`);
  await page.getByTestId('tab-post').click();
  await page.getByTestId('post-field-name').click();
  await page.getByTestId('post-field-name').fill('myName');
  await page.getByTestId('post-field-name').press('Tab');
  await page.getByTestId('post-field-username').fill('myUserName');
  await page.getByTestId('post-field-username').press('Tab');
  await page.getByTestId('post-field-email').fill('my@email.com');
  await page.getByTestId('post-field-email').press('Tab');
  await page.getByTestId('post-field-phone').fill('123123123');
  await page.getByTestId('post-field-website').click();
  await page.getByTestId('post-field-website').fill('mywebsite.com');
  await page.getByTestId('post-field-address.street').click();
  await page.getByTestId('post-field-address.street').fill('Sezamkowa');
  await page.getByTestId('post-field-address.street').press('Tab');
  await page.getByTestId('post-field-address.suite').fill('10');
  await page.getByTestId('post-field-address.suite').press('Tab');
  await page.getByTestId('post-field-address.city').fill('Zakopane');
  await page.getByTestId('post-field-address.city').press('Tab');
  await page.getByTestId('post-field-address.zipcode').fill('10-100');
  await page.getByTestId('post-field-company.name').click();
  await page.getByTestId('post-field-company.name').fill('Zakopianka');
  await page.getByTestId('post-field-company.name').press('Tab');
  await page.getByTestId('post-field-company.catchPhrase').fill('fajnie i drogo');
  await page.getByTestId('post-field-company.catchPhrase').press('Tab');
  await page.getByTestId('post-field-company.bs').fill('turystyka');
  await page.getByTestId('btn-post').click();
  await expect(page.getByTestId('response-panel').getByText('https://jsonplaceholder.')).toBeVisible();
});

// PUT — pełna aktualizacja zasobu
test('Mock PUT /users/1', async ({ page }) => {
  await page.route(`${API_URL}/users/1`, async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();

    const requestBody = route.request().postDataJSON();

    await route.fulfill({
      status: 200,
      json: { id: 1, ...requestBody }, // serwer zwraca zaktualizowany obiekt
    });
  });

  await page.goto(UI_URL);
  // ... asercje
});

// PATCH — częściowa aktualizacja zasobu
test('Mock PATCH /users/1', async ({ page }) => {
  await page.route(`${API_URL}/users/1`, async (route) => {
    if (route.request().method() !== 'PATCH') return route.continue();

    const requestBody = route.request().postDataJSON();

    await route.fulfill({
      status: 200,
      json: { id: 1, name: 'Stara Nazwa', ...requestBody }, // merge z istniejącymi danymi
    });
  });

  await page.goto(UI_URL);
  // ... asercje
});

// DELETE — usunięcie zasobu
test('Mock DELETE /users/1', async ({ page }) => {
  await page.route(`${API_URL}/users/1`, async (route) => {
    if (route.request().method() !== 'DELETE') return route.continue();

    await route.fulfill({
      status: 204, // No Content — typowe dla DELETE
      body: '',
    });
  });

  await page.goto(UI_URL);
  // ... asercje
});
