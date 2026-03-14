import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { failAction, successAction } from '../../tools/action.dto';
import { paginate } from '../../tools/pagination.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async saveUser(createUserDto: CreateUserDto) {
    try {
      const existingUser = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: createUserDto.email },
            { phoneNumber: createUserDto.phoneNumber },
          ],
        },
      });

      if (existingUser) {
        return failAction(
          null,
          false,
          'User with this email or phone number already exists',
        );
      }

      const hashedPin = createUserDto.pinCode
        ? await bcrypt.hash(createUserDto.pinCode, 10)
        : undefined;

      const createdUser = await this.prisma.user.create({
        data: {
          firstName: createUserDto.firstName,
          lastName: createUserDto.lastName,
          email: createUserDto.email,
          phoneNumber: createUserDto.phoneNumber,
          pinCode: hashedPin,
          balance: 0,
          status: 'active',
        },
      });

      if (createdUser) {
        const { pinCode: _, ...userWithoutPin } = createdUser;
        return successAction(userWithoutPin, true, 'User:Created successfuly !');
      }
      return failAction(null, false, 'Error during user creation !');
    } catch (e) {
      console.error(e);
      return `error during action:${e}`;
    }
  }

  async findAll(page?: number, limit?: number) {
    const { take, skip } = paginate(page, limit);
    const [data, total] = await Promise.all([
      this.prisma.user.findMany({ omit: { pinCode: true }, take, skip }),
      this.prisma.user.count(),
    ]);
    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'User:find successfuly !');
  }

  async findById(id: string) {
    return successAction(
      await this.prisma.user.findUnique({
        where: { id },
        omit: { pinCode: true },
      }),
      true,
      'User:find successfuly !',
    );
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto) {
    const recoveredUser = await this.findById(id);
    if (recoveredUser) {
      try {
        const hashedPin = updateUserDto.pinCode
          ? await bcrypt.hash(updateUserDto.pinCode, 10)
          : undefined;

        const userUpdated = await this.prisma.user.update({
          where: {
            id: id,
          },
          data: {
            firstName: updateUserDto.firstName,
            lastName: updateUserDto.lastName,
            email: updateUserDto.email,
            phoneNumber: updateUserDto.phoneNumber,
            pinCode: hashedPin,
          },
        });
        if (userUpdated) {
          const { pinCode: _, ...userWithoutPin } = userUpdated;
          return successAction(userWithoutPin, true, 'User:updated successfuly !');
        } else {
          return failAction(null, false, 'Error during the action !');
        }
      } catch (e) {
        console.error(e);
        throw new Error("Erreur lors de la mise à jour de l'utilisateur", e);
      }
    }
  }

  async deleteUser(id: string) {
    const recoveredUser = await this.findById(id);
    if (recoveredUser) {
      try {
        const userUpdated = await this.prisma.user.update({
          where: {
            id: id,
          },
          data: {
            status: 'inactive',
          },
        });
        if (userUpdated) {
          return successAction(userUpdated, true, 'User:deleted successfuly !');
        } else {
          return failAction(null, false, 'Error during the action !');
        }
      } catch (e) {
        console.error(e);
        throw new Error('Errorr during maj of user');
      }
    }
    return `User not found with id: ${id}`;
  }

  async hardDeleteUser(id: string) {
    try {
      await this.prisma.user.delete({ where: { id } });
      return successAction(null, true, 'User:permanently deleted !');
    } catch (e) {
      console.error(e);
      return failAction(null, false, 'Error during user deletion !');
    }
  }

  async findMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      omit: { pinCode: true, password: true },
    });
    if (!user) return failAction(null, false, 'User not found');

    const [totalOrders, spentAgg] = await Promise.all([
      this.prisma.order.count({ where: { userId } }),
      this.prisma.order.aggregate({
        where: { userId, status: { notIn: ['canceled', 'cancelled'] } },
        _sum: { totalAmount: true },
      }),
    ]);

    return successAction(
      { ...user, totalOrders, totalSpent: spentAgg._sum.totalAmount ?? 0 },
      true,
      'Profile retrieved.',
    );
  }

  async updateMe(userId: string, dto: UpdateMeDto) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        avatar: dto.avatar,
      },
      omit: { pinCode: true, password: true },
    });
    return successAction(updated, true, 'Profile updated.');
  }
}
