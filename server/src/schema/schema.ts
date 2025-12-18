import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  type ImageModel {
    id: ID!
    url: String
    alt: String
  }

  type ProductVariant {
    id: ID!
    title: String
    price: Float
    priceDiscount: Float
    image: ImageModel
  }

  type Product {
    id: ID!
    title: String
    description: String
    variants: [ProductVariant]
  }

  type Query {
    product(id: ID!): Product
    products: [Product]
  }
`;
