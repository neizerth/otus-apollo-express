<template>
  <div id="app">
    <header>
      <h1>Apollo Client + Vue</h1>
    </header>
    <main>
      <CacheDemo />
      <ProductsList />
      <QueryExamples />
      <ProductQuery />
    </main>
  </div>
</template>

<script setup lang="ts">
import ProductQuery from './components/ProductQuery.vue';
import QueryExamples from './components/QueryExamples.vue';
import ProductsList from './components/ProductsList.vue';
import CacheDemo from './components/CacheDemo.vue';
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

header {
  text-align: center;
  margin-bottom: 40px;
}

h1 {
  color: #42b983;
}
</style>

