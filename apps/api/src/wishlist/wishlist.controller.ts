import { Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/types/auth-user.type';
import { WishlistService } from './wishlist.service';

@ApiTags('wishlist')
@Controller('wishlist')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  get(@CurrentUser() user: AuthUser, @Query('locale') locale?: string) {
    return this.wishlistService.get(user!.id, locale);
  }

  @Post(':productId')
  add(
    @CurrentUser() user: AuthUser,
    @Param('productId') productId: string,
    @Query('locale') locale?: string,
  ) {
    return this.wishlistService.add(user!.id, productId, locale);
  }

  @Delete(':productId')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('productId') productId: string,
    @Query('locale') locale?: string,
  ) {
    return this.wishlistService.remove(user!.id, productId, locale);
  }
}
