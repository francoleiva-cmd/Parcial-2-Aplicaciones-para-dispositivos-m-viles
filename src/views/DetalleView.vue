<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const ACCESS_TOKEN =
  'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJkNmZmMWZlZTM4OTYwNmZjMTM1NjVjZjI2OGM2Y2U3OCIsIm5iZiI6MTc4MTYwMjAyNC40NDYsInN1YiI6IjZhMzExNmU4MzBkOWZlZGM2MWNlZmZhZiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.oPh0sRUyGJgRIXeK2Zqv845jsS-fj94K5DLv4p2Gpo4'

const IMG_BASE = 'https://image.tmdb.org/t/p/w500'
const IMG_BG = 'https://image.tmdb.org/t/p/original'

const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${ACCESS_TOKEN}`,
  },
}

const route = useRoute()
const router = useRouter()
const pelicula = ref(null)
const cargando = ref(true)
const esFavorito = ref(false)
const snackbar = ref(false)
const snackbarMsg = ref('')

onMounted(() => {
  cargarDetalle()
})

async function cargarDetalle() {
  const url = `https://api.themoviedb.org/3/movie/${route.params.id}?language=es-ES`
  try {
    const response = await fetch(url, options)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    pelicula.value = data
    verificarFavorito()
  } catch (error) {
    console.error('Error al cargar detalle:', error)
  } finally {
    cargando.value = false
  }
}

function verificarFavorito() {
  const favs = JSON.parse(localStorage.getItem('favoritos') || '[]')
  esFavorito.value = favs.some((f) => f.id === pelicula.value.id)
}

function toggleFavorito() {
  const favs = JSON.parse(localStorage.getItem('favoritos') || '[]')
  if (esFavorito.value) {
    const nuevos = favs.filter((f) => f.id !== pelicula.value.id)
    localStorage.setItem('favoritos', JSON.stringify(nuevos))
    esFavorito.value = false
    snackbarMsg.value = 'Eliminado de favoritos'
  } else {
    favs.push({
      id: pelicula.value.id,
      title: pelicula.value.title,
      poster_path: pelicula.value.poster_path,
      vote_average: pelicula.value.vote_average,
      release_date: pelicula.value.release_date,
    })
    localStorage.setItem('favoritos', JSON.stringify(favs))
    esFavorito.value = true
    snackbarMsg.value = '¡Agregado a favoritos!'
  }
  snackbar.value = true
}

function formatearFecha(fecha) {
  if (!fecha) return 'N/A'
  const [y, m, d] = fecha.split('-')
  return `${d}/${m}/${y}`
}

function formatearDuracion(min) {
  if (!min) return 'N/A'
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${h}h ${m}m`
}
</script>

<template>
  <div>
    <v-btn class="ma-4" prepend-icon="mdi-arrow-left" variant="text" @click="router.back()"
      >Volver</v-btn
    >

    <div v-if="cargando" class="d-flex justify-center py-16">
      <v-progress-circular indeterminate color="blue-darken-4" size="64" />
    </div>

    <div v-else-if="pelicula">
      <div
        class="position-relative"
        style="min-height: 300px; background-size: cover; background-position: center top"
        :style="
          pelicula.backdrop_path
            ? { backgroundImage: `url(${IMG_BG}${pelicula.backdrop_path})` }
            : {}
        "
      >
        <div
          style="
            position: absolute;
            inset: 0;
            background: linear-gradient(to bottom, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.85));
          "
        />
      </div>

      <v-container style="margin-top: -100px; position: relative; z-index: 1">
        <v-row>
          <v-col cols="12" sm="4" md="3">
            <v-img
              :src="
                pelicula.poster_path
                  ? IMG_BASE + pelicula.poster_path
                  : 'https://via.placeholder.com/300x450?text=Sin+imagen'
              "
              rounded="lg"
              elevation="8"
            />
          </v-col>

          <v-col cols="12" sm="8" md="9">
            <h1 class="text-h4 font-weight-bold text-white mb-1">{{ pelicula.title }}</h1>
            <p class="text-grey-lighten-1 mb-3" v-if="pelicula.tagline">{{ pelicula.tagline }}</p>

            <div class="mb-3">
              <v-chip
                v-for="g in pelicula.genres"
                :key="g.id"
                class="mr-1 mb-1"
                size="small"
                color="blue-darken-4"
                >{{ g.name }}</v-chip
              >
            </div>

            <v-row class="mb-4">
              <v-col cols="6" sm="3">
                <div class="text-caption text-grey">Puntuación</div>
                <div class="text-h6 font-weight-bold">
                  <v-icon icon="mdi-star" color="yellow-darken-2" size="18" />
                  {{ pelicula.vote_average?.toFixed(1) }}
                </div>
              </v-col>
              <v-col cols="6" sm="3">
                <div class="text-caption text-grey">Estreno</div>
                <div class="font-weight-bold">{{ formatearFecha(pelicula.release_date) }}</div>
              </v-col>
              <v-col cols="6" sm="3">
                <div class="text-caption text-grey">Duración</div>
                <div class="font-weight-bold">{{ formatearDuracion(pelicula.runtime) }}</div>
              </v-col>
              <v-col cols="6" sm="3">
                <div class="text-caption text-grey">Idioma</div>
                <div class="font-weight-bold text-uppercase">{{ pelicula.original_language }}</div>
              </v-col>
            </v-row>

            <v-btn
              :color="esFavorito ? 'red' : 'blue-darken-4'"
              :prepend-icon="esFavorito ? 'mdi-heart' : 'mdi-heart-outline'"
              @click="toggleFavorito"
              class="mb-4"
            >
              {{ esFavorito ? 'En favoritos' : 'Agregar a favoritos' }}
            </v-btn>

            <div>
              <h3 class="text-subtitle-1 font-weight-bold mb-1">Sinopsis</h3>
              <p class="text-body-2">{{ pelicula.overview || 'Sin descripción disponible.' }}</p>
            </div>

            <div class="mt-4" v-if="pelicula.production_companies?.length">
              <h3 class="text-subtitle-1 font-weight-bold mb-1">Producción</h3>
              <p class="text-body-2">
                {{ pelicula.production_companies.map((c) => c.name).join(', ') }}
              </p>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </div>

    <v-snackbar v-model="snackbar" :timeout="2000" location="bottom">
      {{ snackbarMsg }}
    </v-snackbar>
  </div>
</template>
