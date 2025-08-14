import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { ApproveTransactionDto } from './dto/approve-transaction.dto';
import { RejectTransactionDto } from './dto/reject-transaction.dto';
import { UserJwtAuthGuard } from '../auth/user-jwt-auth.guard';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { User } from '../auth/decorators/user.decorator';
import { JwtUser } from '../auth/interfaces/jwt-user.interface';

@Controller('transactions')
export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard)
  async createTransaction(
    @User() user: JwtUser,
    @Body() createTransactionDto: CreateTransactionDto,
  ) {
    return this.transactionsService.createTransaction(
      user.sub,
      createTransactionDto.type,
      createTransactionDto.amountCents,
    );
  }

  @Get('mine')
  @UseGuards(UserJwtAuthGuard)
  async getUserTransactions(@User() user: JwtUser) {
    return this.transactionsService.getUserTransactions(user.sub);
  }

  @Get('pending')
  @UseGuards(AdminJwtAuthGuard)
  async getPendingTransactions() {
    return this.transactionsService.getPendingTransactions();
  }

  @Post('approve')
  @UseGuards(AdminJwtAuthGuard)
  async approveTransaction(
    @Body() approveTransactionDto: ApproveTransactionDto,
  ) {
    return this.transactionsService.approveTransaction(
      approveTransactionDto.id,
    );
  }

  @Post('reject')
  @UseGuards(AdminJwtAuthGuard)
  async rejectTransaction(@Body() rejectTransactionDto: RejectTransactionDto) {
    return this.transactionsService.rejectTransaction(rejectTransactionDto.id);
  }
}
