import mongoose, { Schema, Document } from 'mongoose';

export interface IImageModel extends Document {
  id: string;
  url?: string;
  alt?: string;
}

const ImageModelSchema: Schema = new Schema(
  {
    url: {
      type: String,
    },
    alt: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Виртуальное поле для id
ImageModelSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Убеждаемся, что виртуальные поля включены в JSON
ImageModelSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model<IImageModel>('ImageModel', ImageModelSchema);
