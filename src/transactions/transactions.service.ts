import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import {
  Transaction,
  TransactionType,
  TransactionStatus,
} from './transaction.entity';
import { User } from '../users/user.entity';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private settingsService: SettingsService,
    private dataSource: DataSource,
  ) {}

  async createTransaction(
    userId: string,
    type: TransactionType,
    amountCents: number,
  ): Promise<Transaction> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    const transaction = this.transactionsRepository.create({
      user,
      type,
      amountCents,
      status: TransactionStatus.PENDING,
    });

    return this.transactionsRepository.save(transaction);
  }

  async getPendingTransactions(): Promise<Transaction[]> {
    return this.transactionsRepository.find({
      where: { status: TransactionStatus.PENDING },
      relations: ['user'],
    });
  }

  async approveTransaction(id: string): Promise<Transaction> {
    return await this.dataSource.transaction(async (manager) => {
      const transaction = await manager.findOne(Transaction, {
        where: { id },
        relations: ['user'],
      });

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      if (transaction.status !== TransactionStatus.PENDING) {
        throw new Error('Transaction is not pending');
      }

      const currentTaxRate = await this.settingsService.getTaxRate();
      const taxAmountCents = Math.floor(
        transaction.amountCents * (currentTaxRate / 100),
      );

      transaction.taxRate = currentTaxRate;
      transaction.taxAmountCents = taxAmountCents;
      transaction.status = TransactionStatus.APPROVED;

      if (transaction.type === TransactionType.DEPOSIT) {
        transaction.user.balanceCents +=
          transaction.amountCents - taxAmountCents;
      } else {
        transaction.user.balanceCents -=
          transaction.amountCents + taxAmountCents;
      }

      await manager.save(User, transaction.user);
      return await manager.save(Transaction, transaction);
    });
  }

  async rejectTransaction(id: string): Promise<Transaction> {
    return await this.dataSource.transaction(async (manager) => {
      const transaction = await manager.findOne(Transaction, {
        where: { id },
      });

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      if (transaction.status !== TransactionStatus.PENDING) {
        throw new Error('Transaction is not pending');
      }

      transaction.status = TransactionStatus.REJECTED;
      return await manager.save(Transaction, transaction);
    });
  }

  async getUserTransactions(userId: string): Promise<Transaction[]> {
    return this.transactionsRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }
}
