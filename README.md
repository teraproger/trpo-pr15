# Практическая работа №15 — Vue погодный менеджер

**Дисциплина:** Технологии разработки программного обеспечения (ТРПО)  
**Результат работы:** Приложение погодного менеджера на **Vue 3 (`<script setup>` и Composition API)** с выбором города из `cities.csv`, запросами к **Open-Meteo**, маппингом `weather_code` через `weather_codes.json`, отображением `current` и `daily`, кнопкой обновления, временем последнего обновления и offline-demo режимом на `mock_forecast.json`.

---

## Требования к окружению
- **Node.js** версии 18 или выше (`npm`)
- **Git**
- Доступ к интернету для Open-Meteo (либо включённый offline-demo режим)

---

## Запуск с нуля
```bash
git clone <ссылка-на-репозиторий>
cd trpo-pr15-student
npm install
npm run dev
```

Проверка production-сборки:
```bash
npm run build
```

---

## API-запрос и схема ответа
- **Базовый URL:** `https://api.open-meteo.com/v1/forecast`
- **Параметры (из `api_fields.json`):** `latitude`, `longitude`, `current=temperature_2m,weather_code,wind_speed_10m`, `daily=weather_code,temperature_2m_max,temperature_2m_min`, `forecast_days=3`, `timezone=auto`
- **Пример URL без секретов:**  
  `https://api.open-meteo.com/v1/forecast?latitude=55.7558&longitude=37.6173&current=temperature_2m%2Cweather_code%2Cwind_speed_10m&daily=weather_code%2Ctemperature_2m_max%2Ctemperature_2m_min&forecast_days=3&timezone=auto`
- **Используемая схема ответа:** `current.temperature_2m`, `current.weather_code`, `current.wind_speed_10m`, `daily.time`, `daily.temperature_2m_max`, `daily.temperature_2m_min`, `daily.weather_code`.

---

## Изменения после шага 12
Добавлена кнопка повторной загрузки («Обновить»), вывод времени последнего успешного обновления (`lastUpdated`), блокировка повторного клика во время загрузки (`:disabled="loading"`) и переключатель offline-demo режима на `mock_forecast.json`.

---

## Обработка ошибочных состояний
1. **Недоступная сеть / ошибка HTTP:** `fetchWeather` перехватывает исключение или `!response.ok`, записывает сообщение в `error` и предлагает загрузить `mock_forecast.json`.
2. **Некорректный ответ API:** `normalizeForecastPayload()` проверяет наличие обязательных полей `current` и `daily` и переводит экран в `error` вместо падения шаблона.
3. **Город не выбран:** при пустом `selectedCityId` выводится контролируемое пустое состояние с подсказкой.
