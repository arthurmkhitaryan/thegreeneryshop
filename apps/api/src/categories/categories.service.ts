import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateCategoryAdminDto, UpdateCategoryAdminDto } from '../admin/dto/admin-category.dto';
import { dtoToI18n, emptyI18n, parseLocale, pickI18n } from '../common/utils/i18n';
import { Category, CategoryDocument } from './schemas/category.schema';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  async create(dto: CreateCategoryAdminDto) {
    try {
      return await this.categoryModel.create({
        name: dtoToI18n(dto.name),
        slug: dto.slug.toLowerCase().trim(),
        description: dto.description ? dtoToI18n(dto.description) : emptyI18n(),
        image: dto.image?.trim() ?? '',
      });
    } catch {
      throw new ConflictException('Slug already exists');
    }
  }

  async findAll() {
    return this.categoryModel.find().sort({ 'name.en': 1 }).lean();
  }

  /** Public storefront — localized strings */
  findAllPublic(localeParam?: string) {
    const locale = parseLocale(localeParam);
    return this.findAll().then((rows) =>
      rows.map((c) => ({
        _id: c._id,
        slug: c.slug,
        name: pickI18n(c.name, locale),
        description: pickI18n(c.description, locale),
        image: c.image,
      })),
    );
  }

  async findById(id: string) {
    if (!Types.ObjectId.isValid(id)) return null;
    return this.categoryModel.findById(id).lean();
  }

  async findBySlug(slug: string) {
    return this.categoryModel.findOne({ slug: slug.toLowerCase() }).lean();
  }

  async update(id: string, dto: UpdateCategoryAdminDto) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Category not found');
    const $set: Record<string, unknown> = {};
    if (dto.name !== undefined) $set.name = dtoToI18n(dto.name);
    if (dto.slug !== undefined) $set.slug = dto.slug.toLowerCase().trim();
    if (dto.description !== undefined) $set.description = dtoToI18n(dto.description);
    if (dto.image !== undefined) $set.image = dto.image.trim();

    if (Object.keys($set).length === 0) {
      const cur = await this.findById(id);
      if (!cur) throw new NotFoundException('Category not found');
      return cur;
    }

    try {
      const doc = await this.categoryModel.findByIdAndUpdate(id, { $set }, { new: true }).lean();
      if (!doc) throw new NotFoundException('Category not found');
      return doc;
    } catch {
      throw new ConflictException('Slug already exists');
    }
  }

  async remove(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Category not found');
    const res = await this.categoryModel.findByIdAndDelete(id);
    if (!res) throw new NotFoundException('Category not found');
    return { ok: true };
  }

  count(): Promise<number> {
    return this.categoryModel.countDocuments();
  }
}
