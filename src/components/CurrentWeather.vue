<template>
  <section class="current-weather">
    <div class="current-top">
      <div>
        <h2>{{ cityName }}</h2>
        <p class="condition-line">
          <span class="weather-icon">{{ icon }}</span>
          <span>{{ label }}</span>
          <span>· ветер {{ current.windSpeed }} м/с</span>
        </p>
      </div>
      <div class="temp-big">{{ Math.round(current.temperature) }}°C</div>
    </div>
    <p v-if="lastUpdated" class="updated-note">Обновлено: {{ lastUpdated }}</p>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { getWeatherLabel, getWeatherIcon } from '../composables/useWeather.js';

const props = defineProps({
  cityName: {
    type: String,
    required: true,
  },
  current: {
    type: Object,
    required: true,
  },
  lastUpdated: {
    type: String,
    default: '',
  },
});

const label = computed(() => getWeatherLabel(props.current.weatherCode));
const icon = computed(() => getWeatherIcon(props.current.weatherCode));
</script>
