import { createRouter, createWebHistory } from "vue-router";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      component: { template: "<p>Benvenuto in NoJam</p>" },
    },
  ],
});
