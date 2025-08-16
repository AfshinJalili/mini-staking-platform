import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module';
import { BalanceSnapshotsService } from './../src/balance-snapshots/balance-snapshots.service';
import { StakingRoundsService } from './../src/staking-rounds/staking-rounds.service';

describe('Mini Staking Platform (e2e)', () => {
  let app: INestApplication<App>;
  let userToken: string;
  let adminToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: false,
        transform: true,
      }),
    );
    app.setGlobalPrefix('api');
    await app.init();

    const testEmail = `testuser${Date.now()}@test.com`;

    await request(app.getHttpServer())
      .post('/api/auth/user/register')
      .send({ email: testEmail, password: 'password123' });

    const userLoginResponse = await request(app.getHttpServer())
      .post('/api/auth/user/login')
      .send({ email: testEmail, password: 'password123' });

    userToken = userLoginResponse.body.access_token;

    const adminLoginResponse = await request(app.getHttpServer())
      .post('/api/auth/admin/login')
      .send({ email: 'admin@example.com', password: 'admin123456' });

    adminToken = adminLoginResponse.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  it('should create a transaction', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/transactions')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ type: 'deposit', amountCents: 1000 })
      .expect(201);

    expect(response.body.type).toBe('deposit');
    expect(response.body.amountCents).toBe(1000);
    expect(response.body.status).toBe('pending');
  });

  it('should approve transaction with tax and verify balance change', async () => {
    await request(app.getHttpServer())
      .post('/api/settings/tax-rate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ taxRate: 5 })
      .expect(201);

    const createResponse = await request(app.getHttpServer())
      .post('/api/transactions')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ type: 'deposit', amountCents: 1000 })
      .expect(201);

    const transactionId = createResponse.body.id;

    await request(app.getHttpServer())
      .post('/api/transactions/approve')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ id: transactionId })
      .expect(201);

    const userProfile = await request(app.getHttpServer())
      .get('/api/auth/user/me')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(userProfile.body.balanceCents).toBeGreaterThan(0);
  });

  it('should get pending transactions for admin', async () => {
    await request(app.getHttpServer())
      .post('/api/transactions')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ type: 'withdrawal', amountCents: 500 })
      .expect(201);

    const response = await request(app.getHttpServer())
      .get('/api/transactions/pending')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('should record daily balance snapshots', async () => {
    const balanceSnapshotsService = app.get(BalanceSnapshotsService);

    await balanceSnapshotsService.recordDailyBalances();

    const response = await request(app.getHttpServer())
      .get('/api/balance-snapshots')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body[0]).toHaveProperty('balanceCents');
    expect(response.body[0]).toHaveProperty('snapshotDate');
    expect(response.body[0]).toHaveProperty('user');
  });

  it('should process staking round profits', async () => {
    const stakingRoundsService = app.get(StakingRoundsService);
    const balanceSnapshotsService = app.get(BalanceSnapshotsService);

    await balanceSnapshotsService.recordDailyBalances();
    await stakingRoundsService.ensureCurrentRound();

    const roundsResponse = await request(app.getHttpServer())
      .get('/api/staking-rounds')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(Array.isArray(roundsResponse.body)).toBe(true);
    expect(roundsResponse.body.length).toBeGreaterThan(0);

    const openRound = roundsResponse.body.find((r) => r.status === 'open');
    if (openRound) {
      const dataSource = app.get(DataSource);
      await dataSource.query(
        'UPDATE staking_round SET status = $1 WHERE id = $2',
        ['closed', openRound.id],
      );

      await request(app.getHttpServer())
        .post(`/api/staking-rounds/${openRound.id}/profit-rate`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ profitRate: 2.5 })
        .expect(201);

      const profitsResponse = await request(app.getHttpServer())
        .get(`/api/staking-rounds/${openRound.id}/profits`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(profitsResponse.body)).toBe(true);
    }
  });
});
