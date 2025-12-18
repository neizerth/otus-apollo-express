import { createApp } from 'vue';
import App from './App.vue';
import { apolloClient } from './apollo/client';

const app = createApp(App);
app.provide('apolloClient', apolloClient);
app.mount('#app');
