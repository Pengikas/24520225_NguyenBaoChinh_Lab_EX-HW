import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Express 5 verifyFirebaseToken Bearer Guard', () => {
  const app = createApp();

  it('returns HTTP 401 when Authorization header is missing', async () => {
    const res = await request(app)
      .post('/api/v2/rooms/community-appeal-hub/messages')
      .send({ text: 'Unauthorized attempt' });
    assert.equal(res.status, 401);
  });

  it('returns HTTP 401 when Bearer token is invalid', async () => {
    const res = await request(app)
      .post('/api/v2/rooms/hen-ho-nhung-khong-yeu/messages')
      .set('Authorization', 'Bearer fake.invalid.token')
      .send({ text: 'Forged token attempt' });
    assert.equal(res.status, 401);
  });
});
