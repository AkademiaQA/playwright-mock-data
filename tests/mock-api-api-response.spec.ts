import { test, expect } from '@playwright/test';
import user from '@mocks/user.json';
import nock from 'nock';

const API_URL = 'https://jsonplaceholder.typicode.com';

test('Mock GET /user/:id', async ({ request }) => {
  nock(API_URL).get('/users/1').reply(200, user);

  const response = await request.get(`${API_URL}/users/1`);
  const body = await response.json();
  console.log('response body:', body);
  expect(body.name).toBe('Janek Zmokowski');
});
