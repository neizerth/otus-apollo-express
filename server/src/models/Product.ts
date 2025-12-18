import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  id: string;
  title?: string;
  description?: string;
  variants?: mongoose.Types.ObjectId[];
}

const ProductSchema: Schema = new Schema(
  {
    title: {
      type: String,
    },
    description: {
      type: String,
    },
    variants: [
      {
        type: Schema.Types.ObjectId,
        ref: 'ProductVariant',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Виртуальное поле для id (преобразует _id в id)
ProductSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Убеждаемся, что виртуальные поля включены в JSON
ProductSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model<IProduct>('Product', ProductSchema);
