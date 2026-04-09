import { IsString, IsOptional, IsPhoneNumber, Matches, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class CreateCustomerDto {
  @ApiProperty({ example: 'Manuel Kinjango' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: '923456789' })
  @IsString()
  @Matches(/^9[1-9]\d{7}$/, { message: 'Invalid Angolan phone number' })
  phone: string;

  @ApiProperty({ example: 'Rangel' })
  @IsString()
  neighborhood: string;

  @ApiPropertyOptional({ example: 'Luanda' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'https://...' })
  @IsOptional()
  @IsString()
  photoUrl?: string;

  @ApiPropertyOptional({ example: 'Cliente pontual, paga sempre na semana seguinte.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {}

export class CustomerQueryDto {
  @ApiPropertyOptional({ example: 'Manuel' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 'Rangel' })
  @IsOptional()
  @IsString()
  neighborhood?: string;

  @ApiPropertyOptional({ example: 'TRUSTED', enum: ['TRUSTED', 'MEDIUM', 'HIGH', 'DEFAULTED'] })
  @IsOptional()
  @IsString()
  riskLevel?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ example: '20' })
  @IsOptional()
  limit?: number;
}
