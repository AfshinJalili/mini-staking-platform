# Mini Staking Platform - Authentication API

Simple authentication system with User and Admin roles using NestJS, TypeORM, and PostgreSQL.

## Environment Variables

Create a `.env` file with the following **required** variables (validated on startup):

```
DATABASE_URL=postgresql://username:password@localhost:5432/mini_staking_platform
JWT_SECRET=your-secret-key-here-change-in-production-minimum-32-chars
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123456
```

**Optional variables:**
```
PORT=3000
NODE_ENV=development
```

**Validation Rules:**
- `DATABASE_URL`: Must be a valid PostgreSQL URI
- `JWT_SECRET`: Minimum 32 characters
- `ADMIN_EMAIL`: Must be a valid email address
- `ADMIN_PASSWORD`: Minimum 6 characters
- `PORT`: Must be a valid port number (defaults to 3000)
- `NODE_ENV`: Must be development, production, or test (defaults to development)

## Start Instructions

### Local Development
```bash
pnpm install
pnpm run start:dev
```

### Docker Development
```bash
docker compose -f docker-compose.dev.yml --env-file .env.dev up --build
```

## API Endpoints

### User Registration
```bash
curl -X POST http://localhost:3000/api/auth/user/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### User Login
```bash
curl -X POST http://localhost:3000/api/auth/user/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### Admin Login
```bash
curl -X POST http://localhost:3000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123456"}'
```

### User Profile (Protected)
```bash
curl -X GET http://localhost:3000/api/auth/user/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Admin Profile (Protected)
```bash
curl -X GET http://localhost:3000/api/auth/admin/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```