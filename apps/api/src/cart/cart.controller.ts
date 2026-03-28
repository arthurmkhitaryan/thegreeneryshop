import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/types/auth-user.type';
import { AddCartItemDto, PatchCartItemDto } from './dto/cart-item.dto';
import { CartService } from './cart.service';

@ApiTags('cart')
@Controller('cart')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  get(@CurrentUser() user: AuthUser, @Query('locale') locale?: string) {
    return this.cartService.getCart(user!.id, locale);
  }

  @Post('items')
  add(
    @CurrentUser() user: AuthUser,
    @Body() dto: AddCartItemDto,
    @Query('locale') locale?: string,
  ) {
    return this.cartService.addItem(user!.id, dto.productId, dto.quantity, locale);
  }

  @Patch('items')
  patch(
    @CurrentUser() user: AuthUser,
    @Body() dto: PatchCartItemDto,
    @Query('locale') locale?: string,
  ) {
    return this.cartService.setQuantity(user!.id, dto.productId, dto.quantity, locale);
  }

  @Delete('items/:productId')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('productId') productId: string,
    @Query('locale') locale?: string,
  ) {
    return this.cartService.removeItem(user!.id, productId, locale);
  }

  @Delete()
  clear(@CurrentUser() user: AuthUser, @Query('locale') locale?: string) {
    return this.cartService.clear(user!.id, locale);
  }
}
