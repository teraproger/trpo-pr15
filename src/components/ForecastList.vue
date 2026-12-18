<template>
  <section class="forecast-section">
    <h3>Прогноз на ближайшие дни</h3>
    <div class="forecast-grid">
      <article v-for="(day, index) in days" :key="day.date" class="forecast-card">
        <div class="forecast-day">{{ dayTitle(day.date, index) }}</div>
        <div class="forecast-icon">{{ getWeatherIcon(day.weatherCode) }}</div>
        <div class="forecast-label">{{ getWeatherLabel(day.weatherCode) }}</div>
        <div class="forecast-temps">
          {{ Math.round(day.maxTemp) }}° / {{ Math.round(day.minTemp) }}°C
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { getWeatherLabel, getWeatherIcon } from '../composables/useWeather.js';

defineProps({
  days: {
    type: Array,
    required: true,
  },
});

function dayTitle(dateStr, index) {
  if (index === 0) return `Сегодня (${dateStr})`;
  if (index === 1) return `Завтра (${dateStr})`;
  return dateStr;
}
</script>
