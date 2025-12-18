<template>
  <div class="cache-demo">
    <h2>Apollo Client Cache Demo</h2>

    <div class="demo-controls">
      <div class="control-group">
        <label>Product ID:</label>
        <input v-model="productId" type="text" placeholder="Enter Product ID" />
        <button @click="fetchProduct" :disabled="loading">
          {{ loading ? 'Loading...' : 'Fetch Product' }}
        </button>
      </div>

      <div class="control-group">
        <button @click="clearCache" class="clear-btn">Clear Cache</button>
        <button @click="refetchAll" class="refetch-btn">Refetch All</button>
      </div>
    </div>

    <div v-if="error" class="error">
      Error: {{ error.message }}
    </div>

    <div class="cache-info">
      <h3>Cache Statistics</h3>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total Requests</div>
          <div class="stat-value">{{ stats.totalRequests }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Cache Hits</div>
          <div class="stat-value cache-hit">{{ stats.cacheHits }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Network Requests</div>
          <div class="stat-value network-request">{{ stats.networkRequests }}</div>
        </div>
      </div>
    </div>

    <div v-if="product" class="product-display">
      <h3>Product Data</h3>
      <div class="data-source" :class="lastRequestSource">
        <span class="source-badge" :class="lastRequestSource">
          {{ lastRequestSource === 'cache' ? '📦 From Cache' : '🌐 From Network' }}
        </span>
        <span class="request-time">
          Request time: {{ lastRequestTime }}ms
        </span>
      </div>
      <div class="product-card">
        <p><strong>ID:</strong> {{ product.id }}</p>
        <p><strong>Title:</strong> {{ product.title || 'N/A' }}</p>
        <p><strong>Description:</strong> {{ product.description || 'N/A' }}</p>
        <p v-if="product.variants && product.variants.length > 0">
          <strong>Variants:</strong> {{ product.variants.length }}
        </p>
      </div>
    </div>

    <div class="request-history">
      <h3>Request History</h3>
      <div v-if="requestHistory.length === 0" class="empty-history">
        No requests yet. Fetch a product to see cache behavior.
      </div>
      <div v-else class="history-list">
        <div
          v-for="(request, index) in requestHistory"
          :key="index"
          class="history-item"
          :class="request.source"
        >
          <div class="history-header">
            <span class="history-badge" :class="request.source">
              {{ request.source === 'cache' ? '📦 Cache' : '🌐 Network' }}
            </span>
            <span class="history-time">{{ request.time }}ms</span>
            <span class="history-timestamp">{{ formatTime(request.timestamp) }}</span>
          </div>
          <div class="history-details">
            Product ID: {{ request.productId }}
          </div>
        </div>
      </div>
    </div>

    <div class="cache-explanation">
      <h3>How Apollo Client Cache Works</h3>
      <ul>
        <li>
          <strong>First Request:</strong> Data is fetched from the network and stored in cache
        </li>
        <li>
          <strong>Subsequent Requests:</strong> Apollo Client returns cached data instantly (cache hit)
        </li>
        <li>
          <strong>Cache Key:</strong> Apollo uses query + variables to create a unique cache key
        </li>
        <li>
          <strong>Automatic Updates:</strong> Cache is automatically updated when mutations occur
        </li>
      </ul>
      <div class="tip">
        💡 <strong>Tip:</strong> Try fetching the same product ID multiple times to see the cache in action!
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
      }
    }
  }
`;

const apolloClient = inject<ApolloClient<any>>('apolloClient');

const productId = ref('');
const product = ref<any>(null);
const loading = ref(false);
const error = ref<Error | null>(null);
const lastRequestSource = ref<'cache' | 'network'>('network');
const lastRequestTime = ref(0);

const stats = ref({
  totalRequests: 0,
  cacheHits: 0,
  networkRequests: 0,
});

interface RequestHistoryItem {
  productId: string;
  source: 'cache' | 'network';
  time: number;
  timestamp: number;
}

const requestHistory = ref<RequestHistoryItem[]>([]);

const fetchProduct = async () => {
  if (!productId.value || !apolloClient) return;

  loading.value = true;
  error.value = null;

  const startTime = performance.now();
  const requestStartTime = Date.now();

  try {
    // Проверяем, есть ли данные в кэше
    const cacheData = apolloClient.cache.readQuery({
      query: GET_PRODUCT,
      variables: { id: productId.value },
    });

    let source: 'cache' | 'network' = 'network';
    let result;

    if (cacheData && cacheData.product) {
      // Данные есть в кэше - используем их
      source = 'cache';
      result = { data: cacheData };
      stats.value.cacheHits++;
    } else {
      // Данных нет в кэше - делаем сетевой запрос
      source = 'network';
      result = await apolloClient.query({
        query: GET_PRODUCT,
        variables: { id: productId.value },
        fetchPolicy: 'cache-first', // Используем cache-first политику
      });
      stats.value.networkRequests++;
    }

    const endTime = performance.now();
    const requestTime = Math.round(endTime - startTime);

    product.value = result.data.product;
    lastRequestSource.value = source;
    lastRequestTime.value = requestTime;
    stats.value.totalRequests++;

    // Добавляем в историю
    requestHistory.value.unshift({
      productId: productId.value,
      source,
      time: requestTime,
      timestamp: requestStartTime,
    });

    // Ограничиваем историю 10 последними запросами
    if (requestHistory.value.length > 10) {
      requestHistory.value = requestHistory.value.slice(0, 10);
    }
  } catch (err: any) {
    error.value = err;
  } finally {
    loading.value = false;
  }
};

const clearCache = () => {
  if (!apolloClient) return;
  apolloClient.cache.reset();
  product.value = null;
  requestHistory.value = [];
  stats.value = {
    totalRequests: 0,
    cacheHits: 0,
    networkRequests: 0,
  };
};

const refetchAll = async () => {
  if (!productId.value || !apolloClient) return;
  loading.value = true;
  try {
    const result = await apolloClient.query({
      query: GET_PRODUCT,
      variables: { id: productId.value },
      fetchPolicy: 'network-only', // Принудительно загружаем из сети
    });
    product.value = result.data.product;
    lastRequestSource.value = 'network';
    stats.value.networkRequests++;
    stats.value.totalRequests++;
  } catch (err: any) {
    error.value = err;
  } finally {
    loading.value = false;
  }
};

const formatTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleTimeString();
};
</script>

<style scoped>
.cache-demo {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.demo-controls {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.control-group label {
  font-weight: bold;
}

.control-group input {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-width: 200px;
}

button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s;
}

button:not(:disabled) {
  background: #42b983;
  color: white;
}

button:hover:not(:disabled) {
  background: #35a372;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.clear-btn {
  background: #e74c3c !important;
}

.clear-btn:hover {
  background: #c0392b !important;
}

.refetch-btn {
  background: #3498db !important;
}

.refetch-btn:hover {
  background: #2980b9 !important;
}

.error {
  background: #fee;
  color: #c33;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.cache-info {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.stat-card {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 4px;
  text-align: center;
}

.stat-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #2c3e50;
}

.stat-value.cache-hit {
  color: #42b983;
}

.stat-value.network-request {
  color: #3498db;
}

.product-display {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.data-source {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  padding: 10px;
  border-radius: 4px;
}

.data-source.cache {
  background: #e8f5e9;
}

.data-source.network {
  background: #e3f2fd;
}

.source-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
}

.source-badge.cache {
  background: #42b983;
  color: white;
}

.source-badge.network {
  background: #3498db;
  color: white;
}

.request-time {
  font-size: 12px;
  color: #666;
}

.product-card {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 4px;
}

.product-card p {
  margin: 8px 0;
}

.request-history {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.empty-history {
  text-align: center;
  color: #999;
  padding: 20px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 15px;
}

.history-item {
  padding: 12px;
  border-radius: 4px;
  border-left: 4px solid;
}

.history-item.cache {
  background: #e8f5e9;
  border-color: #42b983;
}

.history-item.network {
  background: #e3f2fd;
  border-color: #3498db;
}

.history-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 5px;
}

.history-badge {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: bold;
}

.history-badge.cache {
  background: #42b983;
  color: white;
}

.history-badge.network {
  background: #3498db;
  color: white;
}

.history-time {
  font-weight: bold;
  color: #2c3e50;
}

.history-timestamp {
  font-size: 11px;
  color: #999;
  margin-left: auto;
}

.history-details {
  font-size: 12px;
  color: #666;
}

.cache-explanation {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.cache-explanation ul {
  margin: 15px 0;
  padding-left: 20px;
}

.cache-explanation li {
  margin: 10px 0;
  line-height: 1.6;
}

.tip {
  background: #fff3cd;
  border-left: 4px solid #ffc107;
  padding: 12px;
  border-radius: 4px;
  margin-top: 15px;
}
</style>

