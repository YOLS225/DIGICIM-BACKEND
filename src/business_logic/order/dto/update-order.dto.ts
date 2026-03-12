import { ApiProperty } from '@nestjs/swagger';
import { $Enums } from '../../../../generated/prisma';
import Status = $Enums.Status;

export class UpdateOrderDto {
  @ApiProperty({ example: 'confirmed', enum: ['pending', 'confirmed', 'delivered', 'canceled'] })
  status: Status;
}
