import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SiteService } from '../../business_logic/site/site.service';
import { PaginationDto } from '../../tools/pagination.dto';

@ApiTags('Sites')
@Controller('sites')
export class SiteController {
  constructor(private readonly siteService: SiteService) {}

  @Get()
  @ApiOperation({ summary: 'Get all available sites (cimenteries)' })
  async findAll(@Query() pagination: PaginationDto) {
    return this.siteService.findAll(pagination.page, pagination.limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get site by id' })
  async findById(@Param('id') id: string) {
    return this.siteService.findById(id);
  }

  @Get(':id/products')
  @ApiOperation({ summary: 'Get products available at a site' })
  async findProducts(@Param('id') id: string, @Query() pagination: PaginationDto) {
    return this.siteService.findProducts(id, pagination.page, pagination.limit);
  }
}
