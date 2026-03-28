import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { I18nText, I18nTextSchema } from '../../common/schemas/i18n-text.schema';
import { Category } from '../../categories/schemas/category.schema';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ _id: false })
export class ProductCustomAttribute {
  @Prop({ required: true, trim: true })
  key: string;

  @Prop({ type: I18nTextSchema, required: true })
  value: I18nText;
}

const ProductCustomAttributeSchema = SchemaFactory.createForClass(ProductCustomAttribute);

@Schema({ timestamps: true })
export class Product {
  @Prop({ type: I18nTextSchema, required: true })
  name: I18nText;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  shortDescription: I18nText;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  description: I18nText;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ min: 0 })
  compareAtPrice?: number;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: Types.ObjectId, ref: Category.name, required: true })
  category: Types.ObjectId;

  @Prop({ default: 0, min: 0 })
  stock: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ trim: true })
  sku?: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  seoTitle: I18nText;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  seoDescription: I18nText;

  @Prop({ default: false })
  featured: boolean;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  careLight: I18nText;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  careWater: I18nText;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  careHumidity: I18nText;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  careSoil: I18nText;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  dimensionsLabel: I18nText;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  potLabel: I18nText;

  @Prop({ type: [ProductCustomAttributeSchema], default: [] })
  customAttributes: ProductCustomAttribute[];

  @Prop({ min: 0 })
  lowStockThreshold?: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.index({ sku: 1 }, { unique: true, sparse: true });
ProductSchema.index({ featured: 1, sortOrder: 1 });
ProductSchema.index({ 'name.en': 1 });
