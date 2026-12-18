import { ref } from 'vue';
import citiesRaw from '../data/cities.csv?raw';
import apiFields from '../data/api_fields.json';
import weatherCodes from '../data/weather_codes.json';
import mockForecast from '../data/mock_forecast.json';

export function parseCitiesCsv(csvText) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length <= 1) {
    return [];
  }

  return lines.slice(1).map((line) => {
    const [id, name, lat, lon] = line.split(',').map((part) => part.trim());
    return {
      id,
      name,
      latitude: Number(lat),
      longitude: Number(lon),
    };
  }).filter((city) => city.id && city.name && Number.isFinite(city.latitude) && Number.isFinite(city.longitude));
}

export function getWeatherLabel(code) {
  const key = String(code);
  return weatherCodes[key] || `Код погоды ${key}`;
}

export function getWeatherIcon(code) {
  const num = Number(code);
  if (num === 0) return '☀️';
  if (num === 1 || num === 2) return '⛅';
  if (num === 3) return '☁️';
  if (num === 61) return '🌧️';
  return '🌡️';
}

function normalizeForecastPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Пустой или некорректный ответ API');
  }
  const current = raw.current;
  const daily = raw.daily;

  if (!current || typeof current.temperature_2m !== 'number' || typeof current.weather_code !== 'number') {
    throw new Error('В ответе API отсутствуют обязательные поля current');
  }
  if (!daily || !Array.isArray(daily.time) || !Array.isArray(daily.temperature_2m_max) || !Array.isArray(daily.temperature_2m_min)) {
    throw new Error('В ответе API отсутствуют обязательные поля daily');
  }

  const days = daily.time.map((date, idx) => ({
    date,
    maxTemp: daily.temperature_2m_max[idx],
    minTemp: daily.temperature_2m_min[idx],
    weatherCode: Array.isArray(daily.weather_code) ? daily.weather_code[idx] : current.weather_code,
  }));

  return {
    current: {
      temperature: current.temperature_2m,
      windSpeed: typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : 0,
      weatherCode: current.weather_code,
    },
    days,
  };
}

export function useWeather() {
  const cities = ref(parseCitiesCsv(citiesRaw));
  const selectedCityId = ref(cities.value[0]?.id || '');
  const data = ref(null);
  const loading = ref(false);
  const error = ref('');
  const lastUpdated = ref('');
  const offlineMode = ref(false);

  function getSelectedCity() {
    return cities.value.find((city) => city.id === selectedCityId.value) || null;
  }

  function buildForecastUrl(city) {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', String(city.latitude));
    url.searchParams.set('longitude', String(city.longitude));
    url.searchParams.set('current', apiFields.current.join(','));
    url.searchParams.set('daily', apiFields.daily.join(','));
    url.searchParams.set('forecast_days', '3');
    url.searchParams.set('timezone', 'auto');
    return url;
  }

  async function fetchWeather(forceMock = false) {
    if (loading.value) {
      return;
    }

    const city = getSelectedCity();
    if (!city) {
      error.value = 'Город не выбран. Выберите город из списка.';
      data.value = null;
      return;
    }

    loading.value = true;
    error.value = '';

    try {
      let payload;
      if (offlineMode.value || forceMock) {
        payload = mockForecast;
      } else {
        const url = buildForecastUrl(city);
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Ошибка ответа API: HTTP ${response.status}`);
        }
        payload = await response.json();
      }

      data.value = normalizeForecastPayload(payload);
      lastUpdated.value = new Date().toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Не удалось загрузить прогноз';
      data.value = null;
    } finally {
      loading.value = false;
    }
  }

  return {
    cities,
    selectedCityId,
    data,
    loading,
    error,
    lastUpdated,
    offlineMode,
    getSelectedCity,
    fetchWeather,
  };
}
