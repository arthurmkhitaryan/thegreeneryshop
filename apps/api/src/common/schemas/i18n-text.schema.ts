import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class I18nText {
  @Prop({ required: true, trim: true, default: '' })
  en: string;

  @Prop({ trim: true, default: '' })
  ru: string;

  @Prop({ trim: true, default: '' })
  hy: string;
}

export const I18nTextSchema = SchemaFactory.createForClass(I18nText);
