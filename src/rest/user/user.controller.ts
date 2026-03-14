import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  Query,
  ForbiddenException,
} from '@nestjs/common';
import { UserService } from '../../business_logic/user/user.service';
import { CreateUserDto } from '../../business_logic/user/dto/create-user.dto';
import { UpdateUserDto } from '../../business_logic/user/dto/update-user.dto';
import { UpdateMeDto } from '../../business_logic/user/dto/update-me.dto';
import { ApiBody, ApiOperation, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { JwtPayload } from '../../types/jwt-payload.interface';
import { PaginationDto } from '../../tools/pagination.dto';

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my profile with stats' })
  async findMe(@CurrentUser() user: JwtPayload) {
    return this.userService.findMe(user.sub);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update my profile' })
  @ApiBody({ type: UpdateMeDto })
  async updateMe(@CurrentUser() user: JwtPayload, @Body() dto: UpdateMeDto) {
    return this.userService.updateMe(user.sub, dto);
  }

  @Post()
  @ApiBody({ type: CreateUserDto })
  @ApiOperation({ summary: 'Create User' })
  async saveUser(@Body() createUserDto: CreateUserDto) {
    return await this.userService.saveUser(createUserDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all Users' })
  async findAll(@Query() pagination: PaginationDto) {
    return await this.userService.findAll(pagination.page, pagination.limit);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user by Id' })
  async findById(@Param('id') id: string) {
    return await this.userService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update User info' })
  @ApiBody({ type: UpdateUserDto })
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() currentUser: JwtPayload,
  ) {
    if (currentUser.sub !== id)
      throw new ForbiddenException('You can only update your own account');
    return await this.userService.updateUser(id, updateUserDto);
  }

  @Patch('/delete/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deactivate User (soft delete)' })
  async deleteUser(
    @Param('id') id: string,
    @CurrentUser() currentUser: JwtPayload,
  ) {
    if (currentUser.sub !== id)
      throw new ForbiddenException('You can only deactivate your own account');
    return await this.userService.deleteUser(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Permanently delete User (hard delete)' })
  async hardDeleteUser(
    @Param('id') id: string,
    @CurrentUser() currentUser: JwtPayload,
  ) {
    if (currentUser.sub !== id)
      throw new ForbiddenException('You can only delete your own account');
    return await this.userService.hardDeleteUser(id);
  }
}
