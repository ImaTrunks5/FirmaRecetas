import { router } from './router';
import { createApp } from 'vue';
import App from './App.vue';
import BotonBase from './components/ui/BotonBase.vue';
import './style.css';

const app = createApp(App);

app.use(router);
app.component('BotonBase', BotonBase);

app.mount('#app');
