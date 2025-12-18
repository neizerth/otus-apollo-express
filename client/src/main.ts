import { createApp, provide } from 'vue';
import App from './App.vue';
import { apolloClient } from './apollo/client';

const app = createApp(App);
provide('apolloClient', apolloClient);
app.mount('#app');
