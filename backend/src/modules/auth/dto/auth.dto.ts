import { IsString, IsEnum, MinLength, Matches, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../common/enums';

export class RegisterDto {
  @ApiProperty({ example: 'João Silva' })
  @IsString()
  name: string;

  @ApiProperty({ example: '923456789', description: 'Angolan phone number' })
  @IsString()
  @Matches(/^9[1-9]\d{7}$/, { message: 'Invalid Angolan phone number' })
  phone: string;

  @ApiProperty({ example: 'Admin@123' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'Mercearia São João' })
  @IsString()
  storeName: string;

  @ApiProperty({ example: 'mercearia' })
  @IsString()
  storeType: string;

  @ApiProperty({ example: 'Rangel' })
  @IsString()
  neighborhood: string;

  @ApiPropertyOptional({ example: 'Luanda' })
  @IsOptional()
  @IsString()
  city?: string;
}

export class LoginDto {
  @ApiProperty({ example: '923456789' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'Admin@123' })
  @IsString()
  @MinLength(6)
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  refreshToken: string;
}

export class CreateUserDto {
  @ApiProperty({ example: 'Maria Caixa' })
  @IsString()
  name: string;

  @ApiProperty({ example: '923111222' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'Cashier@123' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ enum: UserRole, example: UserRole.CASHIER })
  @IsEnum(UserRole)
  role: UserRole;
}
