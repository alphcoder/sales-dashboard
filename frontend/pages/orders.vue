<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';

const api = useApi();

const orders = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const statusFilter = ref('');

const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const statusColors: Record<string, string> = {
  pending: 'warning',
  processing: 'info',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'error',
};

const headers = [
  { title: '# Заказ', key: 'orderNumber', width: '160px' },
  { title: 'Клиент', key: 'customerName' },
  { title: 'Email', key: 'customerEmail' },
  { title: 'Сумма', key: 'total', align: 'end' as const },
  { title: 'Статус', key: 'status', width: '160px' },
  { title: 'Дата', key: 'createdAt', width: '180px' },
];

async function loadOrders() {
  const params: any = { page: page.value, limit: 20 };
  if (statusFilter.value) params.status = statusFilter.value;
  const data = await api.get<any>('/orders', params);
  orders.value = data.items;
  total.value = data.total;
}

async function updateStatus(orderId: number, status: string) {
  await api.put(`/orders/${orderId}/status`, { status });
  await loadOrders();
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

watch([page, statusFilter], loadOrders);
onMounted(loadOrders);
</script>

<template>
  <div>
    <div class="d-flex align-center mb-4">
      <h1 class="text-h4">Заказы</h1>
      <v-spacer />
      <v-select
        v-model="statusFilter"
        :items="[{ title: 'Все', value: '' }, ...statuses.map(s => ({ title: s, value: s }))]"
        density="compact"
        variant="outlined"
        hide-details
        style="max-width: 200px"
        label="Статус"
      />
    </div>

    <v-data-table
      :headers="headers"
      :items="orders"
      :items-length="total"
      density="comfortable"
    >
      <template #item.total="{ item }">
        {{ Number(item.total).toLocaleString('ru') }} ₽
      </template>
      <template #item.status="{ item }">
        <v-menu>
          <template #activator="{ props }">
            <v-chip v-bind="props" :color="statusColors[item.status]" size="small">
              {{ item.status }}
            </v-chip>
          </template>
          <v-list density="compact">
            <v-list-item
              v-for="s in statuses"
              :key="s"
              :title="s"
              @click="updateStatus(item.id, s)"
            />
          </v-list>
        </v-menu>
      </template>
      <template #item.createdAt="{ item }">
        {{ formatDate(item.createdAt) }}
      </template>
    </v-data-table>
  </div>
</template>
