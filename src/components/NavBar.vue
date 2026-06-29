<script setup>
import { ref } from 'vue'
const mostrar = ref(false)

const navItems = [
  { title: 'Inicio', to: '/', icon: 'mdi-home' },
  { title: 'Películas', to: '/listado', icon: 'mdi-movie' },
  { title: 'Favoritos', to: '/favoritos', icon: 'mdi-heart' },
]
</script>

<template>
  <v-app-bar color="blue-darken-4" elevation="3">
    <v-app-bar-nav-icon @click="mostrar = !mostrar" class="d-flex d-md-none" />
    <v-app-bar-title class="d-flex align-center ga-2">
      <v-icon icon="mdi-movie-star" class="mr-1" />
      CineApp
    </v-app-bar-title>
    <v-spacer />
    <div class="d-none d-md-flex align-center">
      <v-btn
        v-for="item in navItems"
        :key="item.to"
        class="mx-1"
        :to="item.to"
        :prepend-icon="item.icon"
      >{{ item.title }}</v-btn>
    </div>
  </v-app-bar>

  <v-navigation-drawer temporary class="d-md-none" v-model="mostrar">
    <v-list nav>
      <v-list-item
        v-for="item in navItems"
        :key="item.to"
        link
        :title="item.title"
        :to="item.to"
        :prepend-icon="item.icon"
      />
    </v-list>
  </v-navigation-drawer>
</template>
