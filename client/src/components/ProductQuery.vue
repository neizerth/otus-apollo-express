<template>
  <div class="product-query">
    <h2>Product Query</h2>
    <div class="input-section">
      <input
        v-model="productId"
        type="text"
        placeholder="Enter Product ID"
        @keyup.enter="fetchProduct"
      />
      <button @click="fetchProduct" :disabled="loading">
        {{ loading ? 'Loading...' : 'Fetch Product' }}
      </button>
    </div>

    <div v-if="error" class="error">
      Error: {{ error.message }}
    </div>

    <div v-if="product" class="product-card">
      <h3>Product Details</h3>
      <p><strong>ID:</strong> {{ product.id }}</p>
      <p><strong>Title:</strong> {{ product.title || 'N/A' }}</p>
      <p><strong>Description:</strong> {{ product.description || 'N/A' }}</p>
      
      <div v-if="product.variants && product.variants.length > 0" class="variants-section">
        <h4>Variants ({{ product.variants.length }})</h4>
        <div class="variants-list">
          <div v-for="variant in product.variants" :key="variant.id" class="variant-card">
            <div v-if="variant.image" class="variant-image">
              <img 
                :src="variant.image.url || getPlaceholderImage()" 
                :alt="variant.image.alt || variant.title"
                @error="handleImageError"
              />
            </div>
            <div class="variant-info">
              <p><strong>Title:</strong> {{ variant.title || 'N/A' }}</p>
              <div class="price-section">
                <span v-if="variant.priceDiscount" class="price-discount">
                  ${{ variant.priceDiscount.toFixed(2) }}
                </span>
                <span 
                  :class="['price', { 'price-old': variant.priceDiscount }]"
                >
                  ${{ variant.price?.toFixed(2) || 'N/A' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="no-variants">
        <p><em>This product has no variants</em></p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, inject } from 'vue';
import { gql } from '@apollo/client/core';
import type { ApolloClient } from '@apollo/client/core';

const GET_PRODUCT = gql`
  query GetProduct($id: ID!) {
    product(id: $id) {
      id
      title
      description
      variants {
        id
        title
        price
        priceDiscount
        image {
          id
          url
          alt
        }
      }
    }
  }
`;

const apolloClient = inject<ApolloClient<any>>('apolloClient');
const productId = ref('');
const product = ref<any>(null);
const loading = ref(false);
const error = ref<Error | null>(null);

const getPlaceholderImage = (): string => {
  return `data:image/svg+xml;base64,${btoa(
    '<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="200" fill="#ccc"/><text x="50%" y="50%" font-family="Arial" font-size="14" fill="#666" text-anchor="middle" dominant-baseline="middle">No Image</text></svg>'
  )}`;
};

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = getPlaceholderImage();
};

const fetchProduct = async () => {
  if (!productId.value || !apolloClient) return;

  loading.value = true;
  error.value = null;
  product.value = null;

  try {
    const result = await apolloClient.query({
      query: GET_PRODUCT,
      variables: { id: productId.value },
    });
    product.value = result.data.product;
  } catch (err: any) {
    error.value = err;
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.product-query {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
}

.input-section {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

button {
  padding: 10px 20px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

button:hover:not(:disabled) {
  background: #35a372;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.error {
  background: #fee;
  color: #c33;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.product-card {
  background: white;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.product-card h3 {
  margin-top: 0;
  color: #42b983;
}

.product-card p {
  margin: 10px 0;
}

.variants-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ddd;
}

.variants-section h4 {
  margin-top: 0;
  color: #42b983;
}

.variants-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.variant-card {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
}

.variant-image {
  width: 100%;
  height: 150px;
  overflow: hidden;
  background: #f0f0f0;
  border-radius: 4px;
  margin-bottom: 10px;
}

.variant-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.variant-info {
  flex: 1;
}

.variant-card p {
  margin: 5px 0;
  font-size: 14px;
}

.price-section {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
}

.price {
  font-size: 16px;
  font-weight: bold;
  color: #2c3e50;
}

.price-old {
  font-size: 14px;
  color: #999;
  text-decoration: line-through;
  font-weight: normal;
}

.price-discount {
  font-size: 18px;
  font-weight: bold;
  color: #e74c3c;
}

.no-variants {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ddd;
  color: #666;
  font-style: italic;
}
</style>

