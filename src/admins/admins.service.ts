import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Admin } from './admin.entity';

@Injectable()
export class AdminsService {
  constructor(
    @InjectRepository(Admin)
    private adminsRepository: Repository<Admin>,
  ) {}

  async findByEmail(email: string): Promise<Admin | null> {
    return this.adminsRepository.findOne({ where: { email } });
  }

  async create(email: string, passwordHash: string): Promise<Admin> {
    const admin = this.adminsRepository.create({
      email,
      password: passwordHash,
    });
    return this.adminsRepository.save(admin);
  }

  async ensureSeedAdmin(email: string, password: string): Promise<void> {
    const existingAdmin = await this.findByEmail(email);
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(password, 10);
      await this.create(email, passwordHash);
    }
  }
}
