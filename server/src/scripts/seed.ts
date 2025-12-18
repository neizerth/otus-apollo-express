import mongoose from 'mongoose';
import Product from '../models/Product';
import ProductVariant from '../models/ProductVariant';
import ImageModel from '../models/ImageModel';
import { connectDatabase } from '../config/database';

async function seed() {
  try {
    await connectDatabase();

    // Очистка существующих данных
    await Product.deleteMany({});
    await ProductVariant.deleteMany({});
    await ImageModel.deleteMany({});

    // Создание изображений с data URI (SVG placeholder)
    const createPlaceholderImage = (text: string, color: string = '42b983') => {
      return `data:image/svg+xml;base64,${Buffer.from(
        `<svg width="300" height="300" xmlns="http://www.w3.org/2000/svg">
          <rect width="300" height="300" fill="#${color}"/>
          <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="20" fill="white" text-anchor="middle" dominant-baseline="middle">${text}</text>
        </svg>`
      ).toString('base64')}`;
    };

    const image1 = await ImageModel.create({
      url: createPlaceholderImage('Small T-Shirt', '42b983'),
      alt: 'Small T-Shirt',
    });

    const image2 = await ImageModel.create({
      url: createPlaceholderImage('Medium T-Shirt', '2196f3'),
      alt: 'Medium T-Shirt',
    });

    const image3 = await ImageModel.create({
      url: createPlaceholderImage('Large T-Shirt', 'ff9800'),
      alt: 'Large T-Shirt',
    });

    const image4 = await ImageModel.create({
      url: createPlaceholderImage('Red Item', 'e74c3c'),
      alt: 'Red Colored Item',
    });

    const image5 = await ImageModel.create({
      url: createPlaceholderImage('Blue Item', '3498db'),
      alt: 'Blue Colored Item',
    });

    // Создание вариантов для продуктов с вариантами
    const variant1 = await ProductVariant.create({
      title: 'Small Size',
      price: 29.99,
      priceDiscount: 24.99,
      image: image1._id,
    });

    const variant2 = await ProductVariant.create({
      title: 'Medium Size',
      price: 39.99,
      priceDiscount: 34.99,
      image: image2._id,
    });

    const variant3 = await ProductVariant.create({
      title: 'Large Size',
      price: 49.99,
      priceDiscount: 44.99,
      image: image3._id,
    });

    const variant4 = await ProductVariant.create({
      title: 'Red Color',
      price: 19.99,
      priceDiscount: 16.99,
      image: image4._id,
    });

    const variant5 = await ProductVariant.create({
      title: 'Blue Color',
      price: 19.99,
      priceDiscount: 17.99,
      image: image5._id,
    });

    // Продукты БЕЗ вариантов
    const productWithoutVariants1 = await Product.create({
      title: 'Simple Product 1',
      description: 'This product has no variants',
    });

    const productWithoutVariants2 = await Product.create({
      title: 'Simple Product 2',
      description: 'Another product without variants',
    });

    // Продукты С вариантами
    const productWithVariants1 = await Product.create({
      title: 'T-Shirt',
      description: 'A t-shirt with size variants',
      variants: [variant1._id, variant2._id, variant3._id],
    });

    const productWithVariants2 = await Product.create({
      title: 'Colored Item',
      description: 'An item with color variants',
      variants: [variant4._id, variant5._id],
    });

    console.log('✅ Seed data created successfully!');
    console.log('\n📦 Products WITHOUT variants:');
    console.log(`  - ${productWithoutVariants1.title} (ID: ${productWithoutVariants1._id})`);
    console.log(`  - ${productWithoutVariants2.title} (ID: ${productWithoutVariants2._id})`);
    console.log('\n📦 Products WITH variants:');
    console.log(`  - ${productWithVariants1.title} (ID: ${productWithVariants1._id})`);
    console.log(`  - ${productWithVariants2.title} (ID: ${productWithVariants2._id})`);
    console.log('\n📋 Copy these IDs to use in the client:');
    console.log(`  Product without variants: ${productWithoutVariants1._id}`);
    console.log(`  Product with variants: ${productWithVariants1._id}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seed();
