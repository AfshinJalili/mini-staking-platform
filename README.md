# Mini Staking Platform

A comprehensive backend for a staking platform that handles user transactions, tax calculations, administrative controls, nightly balance logging, and profit distributions for staking rounds.

## Features

- **Authentication System**: JWT-based authentication for users and admins with role-based access control
- **Transaction Management**: Deposit/withdrawal requests with admin approval queue and dynamic tax calculations
- **Balance Management**: Automated nightly balance snapshots for profit calculations
- **Staking Rounds**: Automatic monthly lifecycle with profit distribution based on average balances
- **Admin Controls**: Tax rate management and profit rate configuration

## Technologies & Techniques

### Core Stack
- **Backend Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with TypeORM ORM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Package Manager**: pnpm for fast, efficient dependency management

### Key Techniques
- **Dependency Injection**: NestJS IoC container for modular architecture
- **Database Transactions**: Atomic operations for data consistency
- **Scheduled Tasks**: Cron jobs for automated balance snapshots and round management
- **Raw SQL Optimization**: High-performance queries for bulk operations
- **Input Validation**: class-validator decorators with custom DTOs
- **Configuration Management**: Environment variable validation with Joi
- **API Documentation**: Swagger/OpenAPI integration
- **Containerization**: Docker with multi-stage builds for development

## Quick Start

### Using Docker (Recommended)

1. **Start the development environment**:
   ```bash
   pnpm run dev:setup
   ```

2. **View application logs**:
   ```bash
   pnpm run docker:logs
   ```

## Testing

### End-to-End Tests
```bash
# Run tests against Docker containers
pnpm run dev:test

# Run tests and clean up after
pnpm run dev:test:clean
```

### Available Test Commands
- `pnpm run docker:test:setup` - Start test containers
- `pnpm run docker:test:e2e` - Run e2e tests
- `pnpm run docker:test:teardown` - Stop test containers
- `pnpm run docker:test:clean` - Clean test data and volumes

## API Documentation

### Swagger UI
Once the application is running, access the interactive API documentation at:

**🔗 [http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

## Project Structure

```
src/
├── auth/              # Authentication module (JWT, guards, decorators)
├── users/             # User entity and services
├── admins/            # Admin entity and services
├── transactions/      # Transaction management with approval workflow
├── settings/          # Platform settings (tax rates)
├── balance-snapshots/ # Nightly balance logging
├── staking-rounds/    # Monthly staking rounds and profit distribution
└── config/            # Configuration management with validation
```
