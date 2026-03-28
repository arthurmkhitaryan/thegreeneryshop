import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AppLocale, parseLocale, pickI18n } from '../common/utils/i18n';
import { ProductsService } from '../products/products.service';
import { Cart, CartDocument } from './schemas/cart.schema';

function localizeProduct(
  p: Record<string, unknown> | null | undefined,
  locale: AppLocale,
): Record<string, unknown> | null | undefined {
  if (!p || typeof p !== 'object') return p as Record<string, unknown> | undefined;
  const c = p.category as Record<string, unknown> | undefined;
  return {
    ...p,
    name: pickI18n(p.name, locale),
    category: c
      ? { ...c, name: pickI18n(c.name, locale) }
      : c,
  };
}

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private readonly cartModel: Model<CartDocument>,
    private readonly productsService: ProductsService,
  ) {}

  private async getModel(userId: string) {
    let cart = await this.cartModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!cart) {
      cart = await this.cartModel.create({
        userId: new Types.ObjectId(userId),
        items: [],
      });
    }
    return cart;
  }

  async getCart(userId: string, localeParam?: string) {
    const locale = parseLocale(localeParam);
    const cart = await this.getModel(userId);
    await cart.populate({
      path: 'items.productId',
      select: 'name slug price images stock isActive',
      populate: { path: 'category', select: 'name slug' },
    });
    const o = cart.toObject() as unknown as {
      items?: Array<{ productId: Record<string, unknown>; quantity: number }>;
    };
    return {
      ...o,
      items: (o.items ?? []).map((line) => ({
        ...line,
        productId: localizeProduct(line.productId, locale),
      })),
    };
  }

  async addItem(userId: string, productId: string, quantity: number, locale?: string) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new NotFoundException('Product not found');
    }
    const product = await this.productsService.findByIdAdmin(productId);
    if (!product.isActive) throw new BadRequestException('Product unavailable');
    if (product.stock < quantity) {
      throw new BadRequestException('Insufficient stock');
    }
    const cart = await this.getModel(userId);
    const pid = new Types.ObjectId(productId);
    const existing = cart.items.find((i) => i.productId.equals(pid));
    const nextQty = (existing?.quantity ?? 0) + quantity;
    if (nextQty > product.stock) {
      throw new BadRequestException('Insufficient stock');
    }
    if (existing) {
      existing.quantity = nextQty;
    } else {
      cart.items.push({ productId: pid, quantity });
    }
    await cart.save();
    return this.getCart(userId, locale);
  }

  async setQuantity(userId: string, productId: string, quantity: number, locale?: string) {
    if (quantity < 1) {
      return this.removeItem(userId, productId, locale);
    }
    if (!Types.ObjectId.isValid(productId)) {
      throw new NotFoundException('Product not found');
    }
    const product = await this.productsService.findByIdAdmin(productId);
    if (quantity > product.stock) {
      throw new BadRequestException('Insufficient stock');
    }
    const cart = await this.getModel(userId);
    const pid = new Types.ObjectId(productId);
    const line = cart.items.find((i) => i.productId.equals(pid));
    if (!line) throw new NotFoundException('Item not in cart');
    line.quantity = quantity;
    await cart.save();
    return this.getCart(userId, locale);
  }

  async removeItem(userId: string, productId: string, locale?: string) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new NotFoundException('Product not found');
    }
    const cart = await this.getModel(userId);
    const pid = new Types.ObjectId(productId);
    cart.items = cart.items.filter((i) => !i.productId.equals(pid));
    await cart.save();
    return this.getCart(userId, locale);
  }

  async clear(userId: string, locale?: string) {
    const cart = await this.getModel(userId);
    cart.items = [];
    await cart.save();
    return this.getCart(userId, locale);
  }
}
