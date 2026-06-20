<template>
  <v-app>
    <v-navigation-drawer permanent>
      <v-list-item title="Sales Dashboard" subtitle="Аналитика продаж" />
      <v-divider />
      <v-list density="compact" nav>
        <v-list-item prepend-icon="mdi-view-dashboard" title="Дашборд" to="/" />
        <v-list-item prepend-icon="mdi-package-variant" title="Товары" to="/products" />
        <v-list-item prepend-icon="mdi-cart" title="Заказы" to="/orders" />
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <v-container fluid>
        <NuxtPage />
      </v-container>
    </v-main>
  </v-app>
</template>
