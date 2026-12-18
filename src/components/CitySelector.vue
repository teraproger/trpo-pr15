<template>
  <div class="city-selector">
    <label for="city-select">Город (из cities.csv): </label>
    <select
      id="city-select"
      :value="modelValue"
      :disabled="disabled"
      @change="emit('update:modelValue', $event.target.value)"
    >
      <option value="">— Не выбрано —</option>
      <option v-for="city in cities" :key="city.id" :value="city.id">
        {{ city.name }} ({{ city.latitude }}, {{ city.longitude }})
      </option>
    </select>
  </div>
</template>

<script setup>
defineProps({
  cities: {
    type: Array,
    required: true,
  },
  modelValue: {
    type: String,
    required: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue']);
</script>
