<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const IMG_BASE = 'https://image.tmdb.org/t/p/w500'
const router = useRouter()
const favoritos = ref([])

onMounted(() => {
  favoritos.value = JSON.parse(localStorage.getItem('favoritos') || '[]')
})

function eliminar(id) {
  favoritos.value = favoritos.value.filter((f) => f.id !== id)
  localStorage.setItem('favoritos', JSON.stringify(favoritos.value))
}

function verDetalle(id) {
  router.push(`/pelicula/${id}`)
}
</script>

<template>
  <v-container class="py-6">
    <h2 class="text-h5 font-weight-bold mb-4">❤️ Mis Favoritos</h2>

    <div v-if="favoritos.length === 0" class="text-center py-16">
      <v-icon icon="mdi-heart-off" size="64" color="grey" />
      <p class="mt-3 text-grey">Todavía no agregaste ninguna película</p>
      <v-btn color="blue-darken-4" class="mt-3" to="/listado">Ver películas</v-btn>
    </div>

    <v-row v-else>
      <v-col v-for="pelicula in favoritos" :key="pelicula.id" cols="6" sm="4" md="3">
        <v-card class="h-100">
          <v-img
            :src="
              pelicula.poster_path
                ? IMG_BASE + pelicula.poster_path
                : 'https://via.placeholder.com/300x450?text=Sin+imagen'
            "
            aspect-ratio="2/3"
            cover
            @click="verDetalle(pelicula.id)"
            style="cursor: pointer"
          />
          <v-card-title class="text-body-2 font-weight-bold" style="white-space: normal">
            {{ pelicula.title }}
          </v-card-title>
          <v-card-subtitle>
            <v-icon icon="mdi-star" color="yellow-darken-2" size="14" />
            {{ pelicula.vote_average?.toFixed(1) }}
            · {{ pelicula.release_date?.slice(0, 4) }}
          </v-card-subtitle>
          <v-card-actions>
            <v-btn
              color="red"
              variant="text"
              prepend-icon="mdi-heart-broken"
              @click="eliminar(pelicula.id)"
              size="small"
              >Eliminar</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
