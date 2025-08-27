<template>
  <div class="medidor-container">
    <v-chart 
      class="medidor-chart" 
      :option="option"
      @mousedown="handleDragStart"
      @mousemove="handleDrag"
      @mouseup="handleDragEnd"
      @mouseleave="handleDragEnd"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { use } from 'echarts/core';
import { GaugeChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import VChart from 'vue-echarts';

use([CanvasRenderer, GaugeChart]);

const props = defineProps({
  value: {
    type: Number,
    required: true,
    default: 0
  }
});

const emit = defineEmits(['update:value']);

const isDragging = ref(false);
const localValue = ref(props.value);

watch(() => props.value, (newValue) => {
  localValue.value = newValue;
});

const option = computed(() => {
  return {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 10,
        axisLine: {
          lineStyle: {
            width: 20,
            color: [
              [0.25, '#FF6E76'],
              [0.75, '#FFEF62'],
              [1, '#58D9F9']
            ]
          }
        },
        axisLabel: { show: false }, // ❌ Oculta los números alrededor del arco
        splitLine: { show: false }, // ❌ Oculta las líneas de separación
        pointer: { itemStyle: { color: 'auto' } },
        detail: { // ✅ Mantiene el número grande del porcentaje
          fontSize: 30,
          offsetCenter: [0, '70%'],
          formatter: '{value}%',
          color: 'auto'
        },
        data: [{ value: localValue.value }]
      }
    ]
  };
});

const handleDragStart = (e) => {
  isDragging.value = true;
};

const handleDrag = (e) => {
  if (!isDragging.value) return;

  const chartRect = e.target.getBoundingClientRect();
  const centerX = chartRect.width / 2;
  const centerY = chartRect.height;
  const mouseX = e.offsetX;
  const mouseY = e.offsetY;

  const angle = Math.atan2(mouseX - centerX, - (mouseY - centerY));
  const normalizedAngle = (angle + Math.PI) / Math.PI;

  const newValue = Math.max(0, Math.min(100, Math.round(normalizedAngle * 100)));

  localValue.value = newValue;
  emit('update:value', localValue.value);
};

const handleDragEnd = () => {
  isDragging.value = false;
};
</script>

<style scoped>
.medidor-container {
  height: 250px;
  width: 250px;
}
.medidor-chart {
  height: 100%;
  width: 100%;
}
</style>
