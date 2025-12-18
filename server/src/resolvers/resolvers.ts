import Product from '../models/Product';

export const resolvers = {
  Query: {
    product: async (_: any, { id }: { id: string }) => {
      try {
        const product = await Product.findById(id).populate({
          path: 'variants',
          populate: { path: 'image' },
        });
        if (!product) {
          throw new Error(`Product with id ${id} not found`);
        }
        return product;
      } catch (error: any) {
        throw new Error(`Error fetching product: ${error.message}`);
      }
    },
    products: async () => {
      try {
        const products = await Product.find()
          .populate({
            path: 'variants',
            populate: { path: 'image' },
          })
          .limit(10);
        return products;
      } catch (error: any) {
        throw new Error(`Error fetching products: ${error.message}`);
      }
    },
  },
};
