import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { failAction, successAction } from '../../tools/action.dto';
import { paginate } from '../../tools/pagination.dto';

@Injectable()
export class SiteService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page?: number, limit?: number) {
    const { take, skip } = paginate(page, limit);
    const [data, total] = await Promise.all([
      this.prisma.site.findMany({
        where: { available: true },
        take,
        skip,
        orderBy: { name: 'asc' },
      }),
      this.prisma.site.count({ where: { available: true } }),
    ]);
    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Sites retrieved.');
  }

  async findById(id: string) {
    const site = await this.prisma.site.findUnique({ where: { id } });
    if (!site) return failAction(null, false, 'Site not found');
    return successAction(site, true, 'Site retrieved.');
  }

  async findProducts(siteId: string, page?: number, limit?: number) {
    const site = await this.prisma.site.findUnique({ where: { id: siteId } });
    if (!site) return failAction(null, false, 'Site not found');

    const { take, skip } = paginate(page, limit);
    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where: { siteId, status: 'active' },
        take,
        skip,
        orderBy: { name: 'asc' },
      }),
      this.prisma.product.count({ where: { siteId, status: 'active' } }),
    ]);

    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Products retrieved.');
  }
}
