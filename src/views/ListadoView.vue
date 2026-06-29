<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const ACCESS_TOKEN =
  'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJkNmZmMWZlZTM4OTYwNmZjMTM1NjVjZjI2OGM2Y2U3OCIsIm5iZiI6MTc4MTYwMjAyNC40NDYsInN1YiI6IjZhMzExNmU4MzBkOWZlZGM2MWNlZmZhZiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.oPh0sRUyGJgRIXeK2Zqv845jsS-fj94K5DLv4p2Gpo4'


const IMG_BASE = 'https://image.tmdb.org/t/p/w500'

const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${ACCESS_TOKEN}`,
  },
}

const router = useRouter()
const peliculas = ref([])
const cargando = ref(true)
const busqueda = ref('')
const generos = ref([])
const generoSeleccionado = ref(null)
const clasificaciones = ['G', 'PG', 'PG-13', 'R', 'NC-17']
const clasificacionSeleccionada = ref(null)
const buscando = ref(false)
const pagina = ref(1)
const totalPaginas = ref(1)
const modoActual = ref('popular')

onMounted(() => {
  cargarGeneros()
  cargarPopulares()
})

async function cargarGeneros() {
  const url = 'https://api.themoviedb.org/3/genre/movie/list?language=es-ES'
  try {
    const response = await fetch(url, options)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    generos.value = data.genres
  } catch (error) {
    console.error('Error al cargar géneros:', error)
  }
}

async function cargarPopulares() {
  const url = `https://api.themoviedb.org/3/movie/popular?language=es-ES&page=${pagina.value}`
  modoActual.value = 'popular'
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

async function buscar() {
  if (!busqueda.value.trim()) {
    pagina.value = 1
    cargarPopulares()
    return
  }
  const url = `https://api.themoviedb.org/3/search/movie?language=es-ES&query=${encodeURIComponent(busqueda.value)}&page=${pagina.value}`
  modoActual.value = 'busqueda'
  buscando.value = true
  cargando.value = true
  try {
    const response = await fetch(url, options)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    peliculas.value = data.results
    totalPaginas.value = Math.min(data.total_pages || 1, 500)
  } catch (error) {
    console.error('Error al buscar películas:', error)
  } finally {
    cargando.value = false
    buscando.value = false
  }
}

function limpiarBusqueda() {
  busqueda.value = ''
  generoSeleccionado.value = null
  clasificacionSeleccionada.value = null
  pagina.value = 1
  cargarPopulares()
}

function cambiarPagina(nuevaPagina) {
  pagina.value = nuevaPagina
  if (modoActual.value === 'busqueda') {
    buscar()
  } else {
    cargarPopulares()
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const peliculasFiltradas = computed(() => {
  let lista = peliculas.value
  if (generoSeleccionado.value) {
    lista = lista.filter((p) => p.genre_ids?.includes(generoSeleccionado.value))
  }
  if (clasificacionSeleccionada.value) {
    lista = lista.filter((p) => {
      const rating = Math.round(p.vote_average)
      if (clasificacionSeleccionada.value === 'G') return rating <= 5
      if (clasificacionSeleccionada.value === 'PG') return rating === 6
      if (clasificacionSeleccionada.value === 'PG-13') return rating === 7
      if (clasificacionSeleccionada.value === 'R') return rating === 8
      if (clasificacionSeleccionada.value === 'NC-17') return rating >= 9
      return true
    })
  }
  return lista
})

function verDetalle(id) {
  router.push(`/pelicula/${id}`)
}
</script>

<template>
  <v-container class="py-6">
    <h2 class="text-h5 font-weight-bold mb-4">🔍 Buscar Películas</h2>

    <v-row class="mb-4">
      <v-col cols="12" md="6">
        <v-text-field
          v-model="busqueda"
          label="Buscar por título..."
          prepend-inner-icon="mdi-magnify"
          clearable
          variant="outlined"
          density="compact"
          hide-details
          @keyup.enter="buscar"
          @click:clear="limpiarBusqueda"
        />
      </v-col>
      <v-col cols="12" md="2">
        <v-btn color="blue-darken-4" block @click="buscar" :loading="buscando">Buscar</v-btn>
      </v-col>
    </v-row>

    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="4">
        <v-select
          v-model="generoSeleccionado"
          :items="generos"
          item-title="name"
          item-value="id"
          label="Filtrar por género"
          clearable
          variant="outlined"
          density="compact"
          hide-details
        />
      </v-col>
      <v-col cols="12" sm="6" md="4">
        <v-select
          v-model="clasificacionSeleccionada"
          :items="clasificaciones"
          label="Filtrar por clasificación"
          clearable
          variant="outlined"
          density="compact"
          hide-details
        />
      </v-col>
    </v-row>

    <p class="text-body-2 text-medium-emphasis mb-3" v-if="!cargando">
      {{ peliculasFiltradas.length }} resultado(s)
    </p>

    <v-row v-if="cargando">
      <v-col v-for="n in 8" :key="n" cols="6" sm="4" md="3">
        <v-skeleton-loader type="card" />
      </v-col>
    </v-row>

    <v-row v-else-if="peliculasFiltradas.length === 0">
      <v-col cols="12" class="text-center py-10">
        <v-icon icon="mdi-movie-off" size="64" color="grey" />
        <p class="mt-2 text-grey">No se encontraron películas</p>
        <v-btn variant="text" @click="limpiarBusqueda">Limpiar filtros</v-btn>
      </v-col>
    </v-row>

    <v-row v-else>
      <v-col v-for="pelicula in peliculasFiltradas" :key="pelicula.id" cols="6" sm="4" md="3">
        <v-card class="h-100" hover @click="verDetalle(pelicula.id)">
          <v-img
            :src="
              pelicula.poster_path
                ? IMG_BASE + pelicula.poster_path
                : 'https://via.placeholder.com/300x450?text=Sin+imagen'
            "
            aspect-ratio="2/3"
            cover
          />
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

    <div
      class="d-flex justify-center mt-6"
      v-if="totalPaginas > 1 && !generoSeleccionado && !clasificacionSeleccionada"
    >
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
