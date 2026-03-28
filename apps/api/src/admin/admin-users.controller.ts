import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { UsersService } from '../users/users.service';
import { UpdateUserBlockDto } from './dto/admin-user.dto';

@ApiTags('admin-users')
@Controller('admin/users')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(Role.Admin)
@ApiBearerAuth()
export class AdminUsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  list(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.usersService.findAllForAdmin(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Patch(':id/block')
  async block(@Param('id') id: string, @Body() dto: UpdateUserBlockDto) {
    const u = await this.usersService.setBlocked(id, dto.isBlocked);
    return this.usersService.toPublic(u);
  }
}
