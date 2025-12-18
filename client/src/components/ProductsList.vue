<template>
  <div class="products-list">
    <h2>Список товаров</h2>
    
    <div v-if="loading" class="loading">
      Загрузка товаров...
    </div>

    <div v-if="error" class="error">
      Ошибка: {{ error.message }}
    </div>

    <div v-if="products && products.length > 0" class="products-grid">
      <div 
        v-for="product in products" 
        :key="product.id" 
        class="product-card"
      >
        <div class="product-header">
          <h3>{{ product.title || 'Без названия' }}</h3>
          <p class="product-description">{{ product.description || 'Нет описания' }}</p>
        </div>

        <div v-if="product.variants && product.variants.length > 0" class="variants-section">
          <h4>Варианты ({{ product.variants.length }})</h4>
          <div class="variants-grid">
            <div 
              v-for="variant in product.variants" 
              :key="variant.id" 
              class="variant-card"
            >
              <div v-if="variant.image" class="variant-image">
                <img 
                  :src="variant.image.url || getPlaceholderImage()" 
                  :alt="variant.image.alt || variant.title"
                  @error="handleImageError"
                />
              </div>
              <div class="variant-info">
                <h5>{{ variant.title || 'Без названия' }}</h5>
                <div class="price-section">
                  <span v-if="variant.priceDiscount" class="price-discount">
                    ${{ variant.priceDiscount.toFixed(2) }}
                  </span>
                  <span 
                    :class="['price', { 'price-old': variant.priceDiscount }]"
                  >
                    ${{ variant.price?.toFixed(2) || '0.00' }}
                  </span>
                </div>
                <div v-if="variant.priceDiscount" class="discount-badge">
                  Скидка {{ calculateDiscount(variant.price, variant.priceDiscount) }}%
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="no-variants">
          <p><em>Нет вариантов</em></p>
        </div>
      </div>
    </div>

    <div v-else-if="!loading && !error" class="empty-state">
      <p>Товары не найдены</p>
      <p class="hint">Запустите seed скрипт для создания тестовых данных</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, inject } from 'vue';
import { gql } from '@apollo/client/core';
import type { ApolloClient } from '@apollo/client/core';

const GET_PRODUCTS = gql`
  query GetProducts {
    products {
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
const products = ref<any[]>([]);
const loading = ref(false);
const error = ref<Error | null>(null);

const loadProducts = async () => {
  if (!apolloClient) return;

  loading.value = true;
  error.value = null;

  try {
    const result = await apolloClient.query({
      query: GET_PRODUCTS,
    });
    products.value = result.data.products || [];
  } catch (err: any) {
    error.value = err;
    console.error('Error loading products:', err);
  } finally {
    loading.value = false;
  }
};

const calculateDiscount = (price: number, discountPrice: number): number => {
  if (!price || !discountPrice) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
};

const getPlaceholderImage = (): string => {
  return `data:image/svg+xml;base64,${btoa(
    '<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="200" fill="#ccc"/><text x="50%" y="50%" font-family="Arial" font-size="14" fill="#666" text-anchor="middle" dominant-baseline="middle">No Image</text></svg>'
  )}`;
};

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = getPlaceholderImage();
};

onMounted(() => {
  loadProducts();
});
</script>

<style scoped>
.products-list {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.products-list h2 {
  margin-top: 0;
  color: #42b983;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}

.error {
  background: #fee;
  color: #c33;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.product-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.product-header h3 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 20px;
}

.product-description {
  color: #666;
  margin: 10px 0;
  font-size: 14px;
}

.variants-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.variants-section h4 {
  margin-top: 0;
  color: #42b983;
  font-size: 16px;
}

.variants-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.variant-card {
  background: #f9f9f9;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #e0e0e0;
  transition: border-color 0.2s;
}

.variant-card:hover {
  border-color: #42b983;
}

.variant-image {
  width: 100%;
  height: 150px;
  overflow: hidden;
  background: #f0f0f0;
}

.variant-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.variant-info {
  padding: 12px;
}

.variant-info h5 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #2c3e50;
}

.price-section {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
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

.discount-badge {
  display: inline-block;
  background: #e74c3c;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  margin-top: 5px;
}

.no-variants {
  margin-top: 20px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 4px;
  text-align: center;
  color: #999;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

.empty-state .hint {
  font-size: 14px;
  color: #999;
  margin-top: 10px;
}
</style>

