import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { parseLocale, pickI18n, type AppLocale } from '../common/utils/i18n';
import { ProductsService } from '../products/products.service';
import { Wishlist, WishlistDocument } from './schemas/wishlist.schema';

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
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name) private readonly wishlistModel: Model<WishlistDocument>,
    private readonly productsService: ProductsService,
  ) {}

  private async getDoc(userId: string) {
    let doc = await this.wishlistModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!doc) {
      doc = await this.wishlistModel.create({
        userId: new Types.ObjectId(userId),
        productIds: [],
      });
    }
    return doc;
  }

  async get(userId: string, localeParam?: string) {
    const locale = parseLocale(localeParam);
    const doc = await this.getDoc(userId);
    await doc.populate({
      path: 'productIds',
      select: 'name slug price images stock isActive',
      populate: { path: 'category', select: 'name slug' },
    });
    const o = doc.toObject() as unknown as { productIds?: Record<string, unknown>[] };
    return {
      ...o,
      productIds: (o.productIds ?? []).map((p) => localizeProduct(p, locale)),
    };
  }

  async add(userId: string, productId: string, locale?: string) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new NotFoundException('Product not found');
    }
    await this.productsService.findByIdAdmin(productId);
    const doc = await this.getDoc(userId);
    const pid = new Types.ObjectId(productId);
    if (!doc.productIds.some((id) => id.equals(pid))) {
      doc.productIds.push(pid);
      await doc.save();
    }
    return this.get(userId, locale);
  }

  async remove(userId: string, productId: string, locale?: string) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new NotFoundException('Product not found');
    }
    const doc = await this.getDoc(userId);
    const pid = new Types.ObjectId(productId);
    doc.productIds = doc.productIds.filter((id) => !id.equals(pid));
    await doc.save();
    return this.get(userId, locale);
  }
}
