import {
  Controller, Get, Post, Put, Delete, Patch,
  Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { CreateCustomerDto, UpdateCustomerDto, CustomerQueryDto } from './dto/customer.dto';
import { JwtAuthGuard, CurrentUser } from '../../guards';

@ApiTags('Customers')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new customer' })
  create(@Body() dto: CreateCustomerDto, @CurrentUser('storeId') storeId: string) {
    return this.customerService.create(dto, storeId);
  }

  @Get()
  @ApiOperation({ summary: 'List all customers with filters' })
  findAll(@CurrentUser('storeId') storeId: string, @Query() query: CustomerQueryDto) {
    return this.customerService.findAll(storeId, query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Customer statistics for store dashboard' })
  getStats(@CurrentUser('storeId') storeId: string) {
    return this.customerService.getStats(storeId);
  }

  @Get('network/search')
  @ApiOperation({ summary: 'Search customer across the entire network (all stores)' })
  @ApiQuery({ name: 'q', required: true, description: 'Name, phone or global ID' })
  networkSearch(@Query('q') query: string) {
    return this.customerService.networkSearch(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get full customer profile with history' })
  findOne(@Param('id') id: string) {
    return this.customerService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update customer profile' })
  update(@Param('id') id: string, @Body() dto: UpdateCustomerDto) {
    return this.customerService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete customer' })
  remove(@Param('id') id: string) {
    return this.customerService.remove(id);
  }
}
