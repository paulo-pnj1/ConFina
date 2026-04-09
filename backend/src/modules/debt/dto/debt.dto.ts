import { IsString, IsNumber, IsOptional, IsBoolean, IsDateString, Min, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateDebtDto {
  @ApiProperty({ example: 'cust_uuid_here' })
  @IsString()
  customerId: string;

  @ApiProperty({ example: 5000, description: 'Amount in Kwanzas' })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  amount: number;

  @ApiProperty({ example: '2026-05-15' })
  @IsDateString()
  dueDate: string;

  @ApiPropertyOptional({ example: 'Alimentação e higiene' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 3, description: 'Number of installments' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  totalInstallments?: number;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isInsured?: boolean;
}

export class UpdateDebtDto extends PartialType(CreateDebtDto) {}

export class DebtQueryDto {
  @ApiPropertyOptional({ enum: ['PENDING', 'PAID', 'OVERDUE', 'DEFAULTED'] })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  customerId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isInsured?: boolean;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ example: '20' })
  @IsOptional()
  limit?: number;
}
