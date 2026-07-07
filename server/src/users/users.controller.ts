import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { CurrentUser, Roles } from '../common/decorators';
import { OnboardingDto, UpdateProfileDto } from './dto/user.dto';
import { User } from './entities/user.entity';
import { UserRole } from '../common/enums';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 내 정보
  @Get('me')
  me(@CurrentUser('id') userId: string) {
    return this.usersService.getPublicProfile(userId);
  }

  // 온보딩 취향 저장 (FR-ONB-01)
  @Post('me/onboarding')
  onboarding(@CurrentUser('id') userId: string, @Body() dto: OnboardingDto) {
    return this.usersService.setPreferences(userId, dto);
  }

  @Patch('me')
  updateProfile(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(userId, dto);
  }

  // 공개 프로필 (코셰프 프로필 등)
  @Get(':id')
  publicProfile(@Param('id') id: string) {
    return this.usersService.getPublicProfile(id);
  }

  // MD가 사용자 역할 변경 (코셰프 승인 등)
  @Roles(UserRole.MD)
  @Patch(':id/role/:role')
  setRole(
    @CurrentUser() actingUser: User,
    @Param('id') id: string,
    @Param('role') role: UserRole,
  ) {
    return this.usersService.setRole(actingUser, id, role);
  }
}
