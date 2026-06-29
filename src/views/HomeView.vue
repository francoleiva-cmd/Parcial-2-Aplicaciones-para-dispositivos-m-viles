<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const ACCESS_TOKEN =
  'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJkNmZmMWZlZTM4OTYwNmZjMTM1NjVjZjI2OGM2Y2U3OCIsIm5iZiI6MTc4MTYwMjAyNC40NDYsInN1YiI6IjZhMzExNmU4MzBkOWZlZGM2MWNlZmZhZiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.oPh0sRUyGJgRIXeK2Zqv845jsS-fj94K5DLv4p2Gpo4'

const IMG_BASE = 'https://image.tmdb.org/t/p/w500'

const router = useRouter()
const peliculas = ref([])
const cargando = ref(true)
const pagina = ref(1)
const totalPaginas = ref(1)

onMounted(() => {
  cargarPopulares()
})

async function cargarPopulares() {
  const url = `https://api.themoviedb.org/3/movie/popular?language=es-ES&page=${pagina.value}`
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
  }

  cargando.value = true
  try {
    const response = await fetch(url, options)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    peliculas.value = data.results
    totalPaginas.value = Math.min(data.total_pages, 500)
  } catch (error) {
    console.error('Error al cargar películas:', error)
  } finally {
    cargando.value = false
  }
}

function cambiarPagina(nuevaPagina) {
  pagina.value = nuevaPagina
  cargarPopulares()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function verDetalle(id) {
  router.push(`/pelicula/${id}`)
}
</script>

<template>
  <v-container class="py-6">
    <h2 class="text-h5 font-weight-bold mb-4">🎬 Películas Populares</h2>

    <v-row v-if="cargando">
      <v-col v-for="n in 8" :key="n" cols="6" sm="4" md="3">
        <v-skeleton-loader type="card" />
      </v-col>
    </v-row>

    <v-row v-else>
      <v-col v-for="pelicula in peliculas" :key="pelicula.id" cols="6" sm="4" md="3">
        <v-card class="h-100" hover @click="verDetalle(pelicula.id)">
          <v-img
            :src="
              pelicula.poster_path
                ? IMG_BASE + pelicula.poster_path
                : 'https://via.placeholder.com/300x450?text=Sin+imagen'
            "
            aspect-ratio="2/3"
            cover
          >
            <template #placeholder>
              <v-skeleton-loader type="image" />
            </template>
          </v-img>
          <v-card-title class="text-body-2 font-weight-bold" style="white-space: normal">
            {{ pelicula.title }}
          </v-card-title>
          <v-card-subtitle>
            <v-icon icon="mdi-star" color="yellow-darken-2" size="14" />
            {{ pelicula.vote_average?.toFixed(1) }}
            · {{ pelicula.release_date?.slice(0, 4) }}
          </v-card-subtitle>
        </v-card>
      </v-col>
    </v-row>

    <div class="d-flex justify-center mt-6" v-if="totalPaginas > 1">
      <v-pagination
        v-model="pagina"
        :length="totalPaginas"
        :total-visible="5"
        @update:model-value="cambiarPagina"
        color="blue-darken-4"
      />
    </div>
  </v-container>
</template>
