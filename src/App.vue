<template>
  <div class="app-shell">
    <header class="app-header">
      <h1>Практическая работа №15 — Weather Manager</h1>
      <span class="mode-badge">{{ offlineMode ? 'Offline mock' : 'Open-Meteo API' }}</span>
    </header>

    <main class="app-main">
      <section class="panel">
        <div class="controls-row">
          <CitySelector
            :cities="cities"
            :model-value="selectedCityId"
            :disabled="loading"
            @update:model-value="handleCityChange"
          />

          <div class="actions-row">
            <button type="button" class="btn-primary" :disabled="loading" @click="fetchWeather(false)">
              {{ loading ? 'Загрузка...' : 'Обновить' }}
            </button>
            <label class="toggle-mock">
              <input v-model="offlineMode" type="checkbox" @change="fetchWeather(false)" />
              Offline-demo (mock_forecast.json)
            </label>
          </div>
        </div>
      </section>

      <section class="panel">
        <div v-if="loading" class="state-box loading-box">
          Загрузка прогноза погоды...
        </div>

        <div v-else-if="error" class="state-box error-box">
          <p>{{ error }}</p>
          <button type="button" class="btn-secondary" @click="fetchWeather(true)">
            Загрузить mock_forecast.json
          </button>
        </div>

        <div v-else-if="!selectedCity" class="state-box empty-box">
          Выберите город из списка, чтобы получить прогноз.
        </div>

        <div v-else-if="data">
          <CurrentWeather
            :city-name="selectedCity.name"
            :current="data.current"
            :last-updated="lastUpdated"
          />
          <ForecastList :days="data.days" />
        </div>

        <div v-else class="state-box empty-box">
          Нет данных для отображения.
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useWeather } from './composables/useWeather.js';
import CitySelector from './components/CitySelector.vue';
import CurrentWeather from './components/CurrentWeather.vue';
import ForecastList from './components/ForecastList.vue';

const {
  cities,
  selectedCityId,
  data,
  loading,
  error,
  lastUpdated,
  offlineMode,
  getSelectedCity,
  fetchWeather,
} = useWeather();

const selectedCity = computed(() => getSelectedCity());

function handleCityChange(newCityId) {
  selectedCityId.value = newCityId;
  fetchWeather(false);
}

onMounted(() => {
  fetchWeather(false);
});
</script>
