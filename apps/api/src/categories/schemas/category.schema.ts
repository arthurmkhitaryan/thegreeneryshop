import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { I18nText, I18nTextSchema } from '../../common/schemas/i18n-text.schema';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true })
export class Category {
  @Prop({ type: I18nTextSchema, required: true })
  name: I18nText;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ type: I18nTextSchema, default: () => ({ en: '', ru: '', hy: '' }) })
  description: I18nText;

  @Prop({ default: '' })
  image: string;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

CategorySchema.index({ 'name.en': 1 });
