import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { I18nTextDto } from '../admin/dto/i18n-text.dto';
import { CreateProductAdminDto, UpdateProductAdminDto } from '../admin/dto/admin-product.dto';
import { CategoriesService } from '../categories/categories.service';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { AppLocale, dtoToI18n, emptyI18n, parseLocale, pickI18n } from '../common/utils/i18n';
import { Product, ProductDocument } from './schemas/product.schema';

function optDtoToI18n(d?: I18nTextDto) {
  if (!d) return emptyI18n();
  return dtoToI18n(d);
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(dto: CreateProductAdminDto) {
    if (!Types.ObjectId.isValid(dto.categoryId)) {
      throw new NotFoundException('Category not found');
    }
    const cat = await this.categoriesService.findById(dto.categoryId);
    if (!cat) throw new NotFoundException('Category not found');

    const payload = this.buildCreatePayload(dto);
    try {
      return await this.productModel.create(payload);
    } catch {
      throw new ConflictException('Slug or SKU already exists');
    }
  }

  private buildCreatePayload(dto: CreateProductAdminDto): Record<string, unknown> {
    const slug = dto.slug.toLowerCase().trim();
    const base: Record<string, unknown> = {
      name: dtoToI18n(dto.name),
      slug,
      shortDescription: optDtoToI18n(dto.shortDescription),
      description: optDtoToI18n(dto.description),
      price: dto.price,
      images: dto.images?.filter(Boolean) ?? [],
      category: new Types.ObjectId(dto.categoryId),
      stock: dto.stock ?? 0,
      isActive: dto.isActive ?? true,
      tags: dto.tags?.map((t) => t.trim()).filter(Boolean) ?? [],
      sortOrder: dto.sortOrder ?? 0,
      seoTitle: optDtoToI18n(dto.seoTitle),
      seoDescription: optDtoToI18n(dto.seoDescription),
      featured: dto.featured ?? false,
      careLight: optDtoToI18n(dto.careLight),
      careWater: optDtoToI18n(dto.careWater),
      careHumidity: optDtoToI18n(dto.careHumidity),
      careSoil: optDtoToI18n(dto.careSoil),
      dimensionsLabel: optDtoToI18n(dto.dimensionsLabel),
      potLabel: optDtoToI18n(dto.potLabel),
      customAttributes: (dto.customAttributes ?? []).map((a) => ({
        key: a.key.trim(),
        value: dtoToI18n(a.value),
      })),
    };
    if (dto.compareAtPrice != null && dto.compareAtPrice > 0) {
      base.compareAtPrice = dto.compareAtPrice;
    }
    const sku = dto.sku?.trim();
    if (sku) {
      base.sku = sku;
    }
    if (dto.lowStockThreshold != null && dto.lowStockThreshold >= 0) {
      base.lowStockThreshold = dto.lowStockThreshold;
    }
    return base;
  }

  toPublicProduct(p: Record<string, unknown>, locale: AppLocale) {
    const c = p.category as Record<string, unknown> | undefined;
    return {
      _id: p._id,
      slug: p.slug,
      name: pickI18n(p.name, locale),
      shortDescription: pickI18n(p.shortDescription, locale),
      description: pickI18n(p.description, locale),
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      images: p.images,
      stock: p.stock,
      isActive: p.isActive,
      tags: p.tags,
      featured: p.featured,
      sortOrder: p.sortOrder,
      sku: p.sku,
      seoTitle: pickI18n(p.seoTitle, locale),
      seoDescription: pickI18n(p.seoDescription, locale),
      careLight: pickI18n(p.careLight, locale),
      careWater: pickI18n(p.careWater, locale),
      careHumidity: pickI18n(p.careHumidity, locale),
      careSoil: pickI18n(p.careSoil, locale),
      dimensionsLabel: pickI18n(p.dimensionsLabel, locale),
      potLabel: pickI18n(p.potLabel, locale),
      customAttributes: ((p.customAttributes as { key: string; value: unknown }[]) ?? []).map((a) => ({
        key: a.key,
        value: pickI18n(a.value, locale),
      })),
      lowStockThreshold: p.lowStockThreshold,
      category: c
        ? {
            _id: c._id,
            slug: c.slug,
            name: pickI18n(c.name, locale),
          }
        : undefined,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  }

  async findPublic(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const locale = parseLocale(query.locale);
    const filter: Record<string, unknown> = { isActive: true };

    if (query.featured === true) {
      filter.featured = true;
    }

    if (query.q?.trim()) {
      const q = query.q.trim();
      filter.$or = [
        { 'name.en': { $regex: q, $options: 'i' } },
        { 'name.ru': { $regex: q, $options: 'i' } },
        { 'name.hy': { $regex: q, $options: 'i' } },
        { name: { $regex: q, $options: 'i' } },
        { slug: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
        { sku: { $regex: q, $options: 'i' } },
      ];
    }
    if (query.category?.trim()) {
      const cat = await this.categoriesService.findBySlug(query.category.trim());
      if (cat) {
        filter.category = cat._id;
      }
    }

    let sort: Record<string, 1 | -1> = { sortOrder: 1, createdAt: -1 };
    if (query.sort === 'price_asc') sort = { price: 1 };
    else if (query.sort === 'price_desc') sort = { price: -1 };
    else if (query.sort === 'name_asc') sort = { 'name.en': 1 };
    else if (query.sort === 'newest') sort = { createdAt: -1 };
    else if (query.sort === 'sort_order') sort = { sortOrder: 1, createdAt: -1 };

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.productModel
        .find(filter)
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      this.productModel.countDocuments(filter),
    ]);
    return {
      items: items.map((row) => this.toPublicProduct(row as unknown as Record<string, unknown>, locale)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findBySlug(slug: string, localeParam?: string) {
    const locale = parseLocale(localeParam);
    const p = await this.productModel
      .findOne({ slug: slug.toLowerCase(), isActive: true })
      .populate('category', 'name slug')
      .lean();
    if (!p) throw new NotFoundException('Product not found');
    return this.toPublicProduct(p as unknown as Record<string, unknown>, locale);
  }

  async findByIdAdmin(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Product not found');
    const p = await this.productModel.findById(id).populate('category', 'name slug').lean();
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  async findAllAdmin(
    page = 1,
    limit = 24,
    filters?: {
      q?: string;
      categoryId?: string;
      isActive?: string;
      sort?: string;
    },
  ) {
    const filter: Record<string, unknown> = {};

    if (filters?.q?.trim()) {
      const q = filters.q.trim();
      filter.$or = [
        { 'name.en': { $regex: q, $options: 'i' } },
        { 'name.ru': { $regex: q, $options: 'i' } },
        { 'name.hy': { $regex: q, $options: 'i' } },
        { name: { $regex: q, $options: 'i' } },
        { slug: { $regex: q, $options: 'i' } },
        { sku: { $regex: q, $options: 'i' } },
      ];
    }
    if (filters?.categoryId && Types.ObjectId.isValid(filters.categoryId)) {
      filter.category = new Types.ObjectId(filters.categoryId);
    }
    if (filters?.isActive === 'true') filter.isActive = true;
    else if (filters?.isActive === 'false') filter.isActive = false;

    let sort: Record<string, 1 | -1> = { updatedAt: -1 };
    if (filters?.sort === 'name') sort = { 'name.en': 1 };
    else if (filters?.sort === 'name_desc') sort = { 'name.en': -1 };
    else if (filters?.sort === 'price') sort = { price: 1 };
    else if (filters?.sort === 'price_desc') sort = { price: -1 };
    else if (filters?.sort === 'stock') sort = { stock: 1 };
    else if (filters?.sort === 'sort_order') sort = { sortOrder: 1, 'name.en': 1 };
    else if (filters?.sort === 'created') sort = { createdAt: -1 };

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.productModel
        .find(filter)
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      this.productModel.countDocuments(filter),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async update(id: string, dto: UpdateProductAdminDto) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Product not found');

    const $set: Record<string, unknown> = {};
    const $unset: Record<string, ''> = {};

    if (dto.name !== undefined) $set.name = dtoToI18n(dto.name);
    if (dto.slug !== undefined) $set.slug = dto.slug.toLowerCase().trim();
    if (dto.shortDescription !== undefined) $set.shortDescription = dtoToI18n(dto.shortDescription);
    if (dto.description !== undefined) $set.description = dtoToI18n(dto.description);
    if (dto.price !== undefined) $set.price = dto.price;
    if (dto.images !== undefined) $set.images = dto.images.filter(Boolean);
    if (dto.stock !== undefined) $set.stock = dto.stock;
    if (dto.isActive !== undefined) $set.isActive = dto.isActive;
    if (dto.tags !== undefined) $set.tags = dto.tags.map((t) => t.trim()).filter(Boolean);
    if (dto.sortOrder !== undefined) $set.sortOrder = dto.sortOrder;
    if (dto.seoTitle !== undefined) $set.seoTitle = dtoToI18n(dto.seoTitle);
    if (dto.seoDescription !== undefined) $set.seoDescription = dtoToI18n(dto.seoDescription);
    if (dto.featured !== undefined) $set.featured = dto.featured;
    if (dto.careLight !== undefined) $set.careLight = dtoToI18n(dto.careLight);
    if (dto.careWater !== undefined) $set.careWater = dtoToI18n(dto.careWater);
    if (dto.careHumidity !== undefined) $set.careHumidity = dtoToI18n(dto.careHumidity);
    if (dto.careSoil !== undefined) $set.careSoil = dtoToI18n(dto.careSoil);
    if (dto.dimensionsLabel !== undefined) $set.dimensionsLabel = dtoToI18n(dto.dimensionsLabel);
    if (dto.potLabel !== undefined) $set.potLabel = dtoToI18n(dto.potLabel);
    if (dto.customAttributes !== undefined) {
      $set.customAttributes = dto.customAttributes.map((a) => ({
        key: a.key.trim(),
        value: dtoToI18n(a.value),
      }));
    }

    if (dto.compareAtPrice !== undefined) {
      if (dto.compareAtPrice > 0) {
        $set.compareAtPrice = dto.compareAtPrice;
      } else {
        $unset.compareAtPrice = '';
      }
    }

    if (dto.sku !== undefined) {
      const sku = dto.sku.trim();
      if (sku) {
        $set.sku = sku;
      } else {
        $unset.sku = '';
      }
    }

    if (dto.lowStockThreshold !== undefined) {
      if (dto.lowStockThreshold >= 0) {
        $set.lowStockThreshold = dto.lowStockThreshold;
      } else {
        $unset.lowStockThreshold = '';
      }
    }

    if (dto.categoryId) {
      if (!Types.ObjectId.isValid(dto.categoryId)) {
        throw new NotFoundException('Category not found');
      }
      const cat = await this.categoriesService.findById(dto.categoryId);
      if (!cat) throw new NotFoundException('Category not found');
      $set.category = new Types.ObjectId(dto.categoryId);
    }

    const updatePayload: Record<string, unknown> = {};
    if (Object.keys($set).length) updatePayload.$set = $set;
    if (Object.keys($unset).length) updatePayload.$unset = $unset;

    if (!updatePayload.$set && !updatePayload.$unset) {
      return this.findByIdAdmin(id);
    }

    try {
      const doc = await this.productModel
        .findByIdAndUpdate(id, updatePayload, { new: true })
        .populate('category', 'name slug')
        .lean();
      if (!doc) throw new NotFoundException('Product not found');
      return doc;
    } catch (e) {
      if ((e as { code?: number }).code === 11000) {
        throw new ConflictException('Slug or SKU already exists');
      }
      throw e;
    }
  }

  async remove(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Product not found');
    const res = await this.productModel.findByIdAndDelete(id);
    if (!res) throw new NotFoundException('Product not found');
    return { ok: true };
  }

  count(): Promise<number> {
    return this.productModel.countDocuments();
  }

  private stitchPhotoPathsForSlug(slug: string | undefined, fallbackIndex: number): string[] {
    const bySlug: Record<string, string[]> = {
      'fiddle-leaf-fig': [
        '/stitch/photos/photo-049.jpg',
        '/stitch/photos/photo-050.jpg',
        '/stitch/photos/photo-051.jpg',
      ],
      'monstera-deliciosa': ['/stitch/photos/photo-006.jpg'],
      'snake-plant': ['/stitch/photos/photo-041.jpg'],
      'string-of-pearls': ['/stitch/photos/photo-036.jpg'],
      'pink-princess-philodendron': ['/stitch/photos/photo-043.jpg'],
    };
    const pool = [
      '/stitch/photos/photo-018.jpg',
      '/stitch/photos/photo-019.jpg',
      '/stitch/photos/photo-020.jpg',
      '/stitch/photos/photo-021.jpg',
      '/stitch/photos/photo-022.jpg',
    ];
    if (slug && bySlug[slug]) return [...bySlug[slug]];
    return [pool[fallbackIndex % pool.length]];
  }

  async backfillStitchImagesWhereEmpty(): Promise<number> {
    const products = await this.productModel.find({
      $or: [{ images: { $exists: false } }, { images: { $size: 0 } }],
    });
    for (let i = 0; i < products.length; i++) {
      const images = this.stitchPhotoPathsForSlug(products[i].slug, i);
      await this.productModel.updateOne({ _id: products[i]._id }, { $set: { images } });
    }
    return products.length;
  }

  async upgradeLegacyStitchPngImages(): Promise<number> {
    const products = await this.productModel.find({
      images: { $elemMatch: { $regex: /\/stitch\/.*\.png$/ } },
    });
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      const images = this.stitchPhotoPathsForSlug(p.slug, i);
      await this.productModel.updateOne({ _id: p._id }, { $set: { images } });
    }
    return products.length;
  }
}
