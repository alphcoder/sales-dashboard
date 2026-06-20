<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Line, Doughnut } from 'vue-chartjs';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

const api = useApi();

const summary = ref({ totalOrders: 0, totalRevenue: 0, avgOrderValue: 0 });
const revenueData = ref<{ labels: string[]; datasets: any[] }>({ labels: [], datasets: [] });
const statusData = ref<{ labels: string[]; datasets: any[] }>({ labels: [], datasets: [] });

onMounted(async () => {
  const [sum, revenue, statuses] = await Promise.all([
    api.get<any>('/analytics/summary'),
    api.get<any[]>('/analytics/revenue'),
    api.get<any[]>('/analytics/orders-by-status'),
  ]);

  summary.value = sum;

  revenueData.value = {
    labels: revenue.map((r) => r.date),
    datasets: [{
      label: 'Выручка',
      data: revenue.map((r) => r.revenue),
      borderColor: '#6c5ce7',
      backgroundColor: 'rgba(108, 92, 231, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  };

  statusData.value = {
    labels: statuses.map((s) => s.status),
    datasets: [{
      data: statuses.map((s) => parseInt(s.count)),
      backgroundColor: ['#fdcb6e', '#0984e3', '#6c5ce7', '#00b894', '#d63031'],
    }],
  };
});
</script>

<template>
  <div>
    <h1 class="text-h4 mb-6">Дашборд</h1>

    <v-row>
      <v-col cols="4">
        <v-card class="pa-4">
          <div class="text-subtitle-2 text-grey">Всего заказов</div>
          <div class="text-h4">{{ summary.totalOrders }}</div>
        </v-card>
      </v-col>
      <v-col cols="4">
        <v-card class="pa-4">
          <div class="text-subtitle-2 text-grey">Выручка</div>
          <div class="text-h4">{{ Number(summary.totalRevenue).toLocaleString('ru') }} ₽</div>
        </v-card>
      </v-col>
      <v-col cols="4">
        <v-card class="pa-4">
          <div class="text-subtitle-2 text-grey">Средний чек</div>
          <div class="text-h4">{{ Number(summary.avgOrderValue).toLocaleString('ru') }} ₽</div>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-4">
      <v-col cols="8">
        <v-card class="pa-4">
          <div class="text-h6 mb-4">Выручка за 30 дней</div>
          <Line v-if="revenueData.labels.length" :data="revenueData" :options="{ responsive: true }" />
        </v-card>
      </v-col>
      <v-col cols="4">
        <v-card class="pa-4">
          <div class="text-h6 mb-4">Заказы по статусу</div>
          <Doughnut v-if="statusData.labels.length" :data="statusData" />
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>
