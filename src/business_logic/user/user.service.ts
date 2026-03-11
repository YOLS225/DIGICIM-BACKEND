import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { failAction, successAction } from '../../tools/action.dto';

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

      const createdUser = await this.prisma.user.create({
        data: {
          firstName: createUserDto.firstName,
          lastName: createUserDto.lastName,
          email: createUserDto.email,
          phoneNumber: createUserDto.phoneNumber,
          pinCode: createUserDto.pinCode,
          balance: createUserDto.balance ?? 0,
          status: createUserDto.status ?? 'active',
        },
      });

      if (createdUser) {
        return successAction(createdUser, true, 'User:Created successfuly !');
      }
      return failAction(null, false, 'Error during user creation !');
    } catch (e) {
      console.error(e);
      return `error during action:${e}`;
    }
  }

  async findAll() {
    return successAction(
      await this.prisma.user.findMany(),
      true,
      'User:find successfuly !',
    );
  }

  async findById(id: string) {
    return successAction(
      await this.prisma.user.findUnique({
        where: {
          id: id,
        },
      }),
      true,
      'User:find successfuly !',
    );
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto) {
    const recoveredUser = await this.findById(id);
    if (recoveredUser) {
      try {
        const userUpdated = await this.prisma.user.update({
          where: {
            id: id,
          },
          data: {
            firstName: updateUserDto.firstName,
            lastName: updateUserDto.lastName,
            email: updateUserDto.email,
            phoneNumber: updateUserDto.phoneNumber,
            pinCode: updateUserDto.pinCode,
            balance: updateUserDto.balance,
            status: updateUserDto.status,
          },
        });
        if (userUpdated) {
          return successAction(userUpdated, true, 'User:updated successfuly !');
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
}
