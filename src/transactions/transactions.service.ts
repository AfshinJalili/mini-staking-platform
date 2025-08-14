import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType, TransactionStatus } from './transaction.entity';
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
  ) {}

  async createTransaction(userId: string, type: TransactionType, amountCents: number): Promise<Transaction> {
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
    const transaction = await this.transactionsRepository.findOne({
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
    const taxAmountCents = Math.floor(transaction.amountCents * (currentTaxRate / 100));

    transaction.taxRate = currentTaxRate;
    transaction.taxAmountCents = taxAmountCents;
    transaction.status = TransactionStatus.APPROVED;

    if (transaction.type === TransactionType.DEPOSIT) {
      transaction.user.balanceCents += transaction.amountCents - taxAmountCents;
    } else {
      transaction.user.balanceCents -= transaction.amountCents + taxAmountCents;
    }

    await this.usersRepository.save(transaction.user);
    return this.transactionsRepository.save(transaction);
  }

  async rejectTransaction(id: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findOne({ where: { id } });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new Error('Transaction is not pending');
    }

    transaction.status = TransactionStatus.REJECTED;
    return this.transactionsRepository.save(transaction);
  }

  async getUserTransactions(userId: string): Promise<Transaction[]> {
    return this.transactionsRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }
}
