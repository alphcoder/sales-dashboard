<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';

const api = useApi();

const products = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const search = ref('');
const dialog = ref(false);
const editingProduct = ref<any>(null);
const form = ref({ name: '', sku: '', price: 0, stock: 0, category: '' });

const headers = [
  { title: 'SKU', key: 'sku', width: '120px' },
  { title: 'Название', key: 'name' },
  { title: 'Категория', key: 'category' },
  { title: 'Цена', key: 'price', align: 'end' as const },
  { title: 'Остаток', key: 'stock', align: 'end' as const },
  { title: 'Действия', key: 'actions', sortable: false, width: '120px' },
];

async function loadProducts() {
  const params: any = { page: page.value, limit: 20 };
  if (search.value) params.search = search.value;
  const data = await api.get<any>('/products', params);
  products.value = data.items;
  total.value = data.total;
}

function openCreate() {
  editingProduct.value = null;
  form.value = { name: '', sku: '', price: 0, stock: 0, category: '' };
  dialog.value = true;
}

function openEdit(product: any) {
  editingProduct.value = product;
  form.value = { ...product };
  dialog.value = true;
}

async function save() {
  if (editingProduct.value) {
    await api.put(`/products/${editingProduct.value.id}`, form.value);
  } else {
    await api.post('/products', form.value);
  }
  dialog.value = false;
  await loadProducts();
}

async function remove(id: number) {
  await api.del(`/products/${id}`);
  await loadProducts();
}

watch([page, search], loadProducts);
onMounted(loadProducts);
</script>

<template>
  <div>
    <div class="d-flex align-center mb-4">
      <h1 class="text-h4">Товары</h1>
      <v-spacer />
      <v-text-field
        v-model="search"
        density="compact"
        variant="outlined"
        prepend-inner-icon="mdi-magnify"
        placeholder="Поиск..."
        hide-details
        class="mr-4"
        style="max-width: 300px"
      />
      <v-btn color="primary" @click="openCreate">Добавить товар</v-btn>
    </div>

    <v-data-table
      :headers="headers"
      :items="products"
      :items-length="total"
      density="comfortable"
    >
      <template #item.price="{ item }">
        {{ Number(item.price).toLocaleString('ru') }} ₽
      </template>
      <template #item.actions="{ item }">
        <v-btn icon="mdi-pencil" size="small" variant="text" @click="openEdit(item)" />
        <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click="remove(item.id)" />
      </template>
    </v-data-table>

    <v-dialog v-model="dialog" max-width="500">
      <v-card>
        <v-card-title>{{ editingProduct ? 'Редактировать' : 'Новый товар' }}</v-card-title>
        <v-card-text>
          <v-text-field v-model="form.name" label="Название" class="mb-2" />
          <v-text-field v-model="form.sku" label="SKU" class="mb-2" :disabled="!!editingProduct" />
          <v-text-field v-model.number="form.price" label="Цена" type="number" class="mb-2" />
          <v-text-field v-model.number="form.stock" label="Остаток" type="number" class="mb-2" />
          <v-text-field v-model="form.category" label="Категория" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="dialog = false">Отмена</v-btn>
          <v-btn color="primary" @click="save">Сохранить</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
