import mongoose, { Schema, Document } from 'mongoose';

export interface IProductVariant extends Document {
  id: string;
  title?: string;
  price?: number;
  priceDiscount?: number;
  image?: mongoose.Types.ObjectId;
}

const ProductVariantSchema: Schema = new Schema(
  {
    title: {
      type: String,
    },
    price: {
      type: Number,
    },
    priceDiscount: {
      type: Number,
    },
    image: {
      type: Schema.Types.ObjectId,
      ref: 'ImageModel',
    },
  },
  {
    timestamps: true,
  }
);

// Виртуальное поле для id
ProductVariantSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Убеждаемся, что виртуальные поля включены в JSON
ProductVariantSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model<IProductVariant>('ProductVariant', ProductVariantSchema);
