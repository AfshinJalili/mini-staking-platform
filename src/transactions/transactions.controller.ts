import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { ApproveTransactionDto } from './dto/approve-transaction.dto';
import { RejectTransactionDto } from './dto/reject-transaction.dto';
import { UserJwtAuthGuard } from '../auth/user-jwt-auth.guard';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { User } from '../auth/decorators/user.decorator';
import { JwtUser } from '../auth/interfaces/jwt-user.interface';

@ApiTags('transactions')
@ApiBearerAuth()
@Controller('transactions')
export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  @Post()
  @UseGuards(UserJwtAuthGuard)
  @ApiOperation({ summary: 'Create new transaction' })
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
  @ApiOperation({ summary: 'Get user transactions' })
  async getUserTransactions(@User() user: JwtUser) {
    return this.transactionsService.getUserTransactions(user.sub);
  }

  @Get('pending')
  @UseGuards(AdminJwtAuthGuard)
  @ApiOperation({ summary: 'Get pending transactions' })
  async getPendingTransactions() {
    return this.transactionsService.getPendingTransactions();
  }

  @Post('approve')
  @UseGuards(AdminJwtAuthGuard)
  @ApiOperation({ summary: 'Approve transaction' })
  async approveTransaction(
    @Body() approveTransactionDto: ApproveTransactionDto,
  ) {
    return this.transactionsService.approveTransaction(
      approveTransactionDto.id,
    );
  }

  @Post('reject')
  @UseGuards(AdminJwtAuthGuard)
  @ApiOperation({ summary: 'Reject transaction' })
  async rejectTransaction(@Body() rejectTransactionDto: RejectTransactionDto) {
    return this.transactionsService.rejectTransaction(rejectTransactionDto.id);
  }
}
