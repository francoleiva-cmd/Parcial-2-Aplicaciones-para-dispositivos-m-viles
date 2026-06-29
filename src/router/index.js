import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import ListadoView from '@/views/ListadoView.vue'
import DetalleView from '@/views/DetalleView.vue'
import FavoritosView from '@/views/FavoritosView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/listado', component: ListadoView },
  { path: '/pelicula/:id', component: DetalleView },
  { path: '/favoritos', component: FavoritosView },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
