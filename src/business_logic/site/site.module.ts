import { Module } from '@nestjs/common';
import { SiteService } from './site.service';
import { SiteController } from '../../rest/site/site.controller';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [SiteController],
  providers: [SiteService, PrismaService],
})
export class SiteModule {}
