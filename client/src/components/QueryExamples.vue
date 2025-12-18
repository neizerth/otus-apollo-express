<template>
  <div class="query-examples">
    <h2>GraphQL Query Examples</h2>
    
    <div class="product-ids-section">
      <div class="id-input-group">
        <label>ID продукта без вариантов:</label>
        <input v-model="exampleProductId" type="text" placeholder="Введите ID продукта" />
      </div>
      <div class="id-input-group">
        <label>ID продукта с вариантами:</label>
        <input v-model="exampleProductWithVariantsId" type="text" placeholder="Введите ID продукта" />
      </div>
      <button @click="loadProducts" :disabled="loadingProducts" class="load-btn">
        {{ loadingProducts ? 'Загрузка...' : 'Загрузить список продуктов' }}
      </button>
      <div v-if="productsList.length > 0" class="products-list">
        <p><strong>Доступные продукты:</strong></p>
        <div class="products-grid">
          <div 
            v-for="p in productsList" 
            :key="p.id" 
            class="product-item"
            :class="{ 'has-variants': p.variants && p.variants.length > 0 }"
            @click="selectProduct(p)"
          >
            <strong>{{ p.title }}</strong>
            <span class="product-id">{{ p.id }}</span>
            <span class="variants-badge" v-if="p.variants && p.variants.length > 0">
              {{ p.variants.length }} вариантов
            </span>
            <span class="no-variants-badge" v-else>Без вариантов</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="examples-grid">
      <!-- Пример 1: Базовый запрос без вариантов -->
      <div class="example-card">
        <h3>1. Базовый запрос (без вариантов)</h3>
        <pre class="query-code"><code>query {
  product(id: "{{ exampleProductId }}") {
    id
    title
    description
  }
}</code></pre>
        <button @click="executeExample(1)" :disabled="loading">
          {{ loading === 1 ? 'Выполняется...' : 'Выполнить запрос' }}
        </button>
        <div v-if="result1" class="result">
          <strong>Результат:</strong>
          <pre>{{ JSON.stringify(result1, null, 2) }}</pre>
        </div>
      </div>

      <!-- Пример 2: Запрос с вариантами -->
      <div class="example-card">
        <h3>2. Запрос с вариантами</h3>
        <pre class="query-code"><code>query {
  product(id: "{{ exampleProductWithVariantsId }}") {
    id
    title
    description
    variants {
      id
      title
      price
      priceDiscount
      image {
        url
        alt
      }
    }
  }
}</code></pre>
        <button @click="executeExample(2)" :disabled="loading">
          {{ loading === 2 ? 'Выполняется...' : 'Выполнить запрос' }}
        </button>
        <div v-if="result2" class="result">
          <strong>Результат:</strong>
          <pre>{{ JSON.stringify(result2, null, 2) }}</pre>
        </div>
      </div>

      <!-- Пример 3: Только варианты -->
      <div class="example-card">
        <h3>3. Только варианты товара</h3>
        <pre class="query-code"><code>query {
  product(id: "{{ exampleProductWithVariantsId }}") {
    title
    variants {
      title
      price
      priceDiscount
    }
  }
}</code></pre>
        <button @click="executeExample(3)" :disabled="loading">
          {{ loading === 3 ? 'Выполняется...' : 'Выполнить запрос' }}
        </button>
        <div v-if="result3" class="result">
          <strong>Результат:</strong>
          <pre>{{ JSON.stringify(result3, null, 2) }}</pre>
        </div>
      </div>

      <!-- Пример 4: Минимальный запрос -->
      <div class="example-card">
        <h3>4. Минимальный запрос</h3>
        <pre class="query-code"><code>query {
  product(id: "{{ exampleProductId }}") {
    title
    description
  }
}</code></pre>
        <button @click="executeExample(4)" :disabled="loading">
          {{ loading === 4 ? 'Выполняется...' : 'Выполнить запрос' }}
        </button>
        <div v-if="result4" class="result">
          <strong>Результат:</strong>
          <pre>{{ JSON.stringify(result4, null, 2) }}</pre>
        </div>
      </div>
    </div>

    <div class="info-box">
      <p><strong>💡 Совет:</strong> Используйте ID продуктов из результатов seed скрипта для тестирования запросов.</p>
      <p>Запустите <code>cd server && npm run seed</code> для создания тестовых данных.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, inject } from 'vue';
import { gql } from '@apollo/client/core';
import type { ApolloClient } from '@apollo/client/core';

const apolloClient = inject<ApolloClient<any>>('apolloClient');

// Примеры ID
const exampleProductId = ref('');
const exampleProductWithVariantsId = ref('');

const loading = ref(0);
const loadingProducts = ref(false);
const result1 = ref<any>(null);
const result2 = ref<any>(null);
const result3 = ref<any>(null);
const result4 = ref<any>(null);
const productsList = ref<any[]>([]);

// Запросы
const QUERY_1 = gql`
  query GetProductBasic($id: ID!) {
    product(id: $id) {
      id
      title
      description
    }
  }
`;

const QUERY_2 = gql`
  query GetProductWithVariants($id: ID!) {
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

const QUERY_3 = gql`
  query GetProductVariantsOnly($id: ID!) {
    product(id: $id) {
      title
      variants {
        title
        price
        priceDiscount
      }
    }
  }
`;

const QUERY_4 = gql`
  query GetProductMinimal($id: ID!) {
    product(id: $id) {
      title
      description
    }
  }
`;

const QUERY_PRODUCTS = gql`
  query GetProducts {
    products {
      id
      title
      variants {
        id
        title
      }
    }
  }
`;

const loadProducts = async () => {
  if (!apolloClient) return;

  loadingProducts.value = true;
  try {
    const result = await apolloClient.query({
      query: QUERY_PRODUCTS,
    });
    productsList.value = result.data.products || [];
  } catch (err: any) {
    console.error('Error loading products:', err);
    alert('Ошибка загрузки продуктов: ' + err.message);
  } finally {
    loadingProducts.value = false;
  }
};

const selectProduct = (product: any) => {
  const hasVariants = product.variants && product.variants.length > 0;
  if (hasVariants) {
    exampleProductWithVariantsId.value = product.id;
  } else {
    exampleProductId.value = product.id;
  }
};

const executeExample = async (exampleNum: number) => {
  if (!apolloClient) return;

  const productId =
    exampleNum === 1 || exampleNum === 4
      ? exampleProductId.value
      : exampleProductWithVariantsId.value;

  if (!productId) {
    alert('Пожалуйста, выберите или введите ID продукта');
    return;
  }

  loading.value = exampleNum;
  const resultRef =
    exampleNum === 1 ? result1 : exampleNum === 2 ? result2 : exampleNum === 3 ? result3 : result4;
  const query =
    exampleNum === 1 ? QUERY_1 : exampleNum === 2 ? QUERY_2 : exampleNum === 3 ? QUERY_3 : QUERY_4;

  try {
    const result = await apolloClient.query({
      query,
      variables: { id: productId },
    });
    resultRef.value = result.data.product;
  } catch (err: any) {
    resultRef.value = { error: err.message };
  } finally {
    loading.value = 0;
  }
};
</script>

<style scoped>
.query-examples {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.examples-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.example-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.example-card h3 {
  margin-top: 0;
  color: #42b983;
  font-size: 18px;
}

.query-code {
  background: #282c34;
  color: #abb2bf;
  padding: 15px;
  border-radius: 4px;
  overflow-x: auto;
  margin: 15px 0;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
}

.query-code code {
  color: #abb2bf;
}

button {
  padding: 10px 20px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin-top: 10px;
}

button:hover:not(:disabled) {
  background: #35a372;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.result {
  margin-top: 15px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 4px;
  border-left: 3px solid #42b983;
}

.result pre {
  margin: 10px 0 0 0;
  font-size: 12px;
  overflow-x: auto;
  color: #2c3e50;
}

.info-box {
  background: #e3f2fd;
  padding: 15px;
  border-radius: 4px;
  border-left: 4px solid #2196f3;
}

.info-box p {
  margin: 5px 0;
}

.info-box code {
  background: #fff;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
}

.product-ids-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.id-input-group {
  margin-bottom: 15px;
}

.id-input-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #2c3e50;
}

.id-input-group input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.load-btn {
  margin-top: 10px;
  width: 100%;
}

.products-list {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ddd;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 10px;
  margin-top: 10px;
}

.product-item {
  background: #f9f9f9;
  padding: 12px;
  border-radius: 4px;
  border: 2px solid #e0e0e0;
  cursor: pointer;
  transition: all 0.2s;
}

.product-item:hover {
  border-color: #42b983;
  background: #f0f9f5;
}

.product-item.has-variants {
  border-color: #42b983;
}

.product-id {
  display: block;
  font-size: 11px;
  color: #666;
  margin-top: 5px;
  font-family: 'Courier New', monospace;
}

.variants-badge {
  display: inline-block;
  background: #42b983;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  margin-top: 5px;
}

.no-variants-badge {
  display: inline-block;
  background: #ccc;
  color: #666;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  margin-top: 5px;
}
</style>

