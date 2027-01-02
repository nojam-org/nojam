import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import LoginView from "../views/LoginView.vue";
import RegistrationView from "../views/RegistrationView.vue";
import PasswordRecoveryView from "../views/PasswordRecoveryView.vue";
import MapView from "../views/MapView.vue";
import SavedPlacesView from "../views/SavedPlacesView.vue";
import PrivacySettingsView from "../views/PrivacySettingsView.vue";
import ReportView from "../views/ReportView.vue";
import ReputationView from "../views/ReputationView.vue";
import NotificationSettingsView from "../views/NotificationSettingsView.vue";
import VerifyEmailView from "../views/VerifyEmailView.vue";
import { requireAuth } from "./guards";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/map", name: "map", component: MapView },
    { path: "/login", name: "login", component: LoginView },
    { path: "/register", name: "register", component: RegistrationView },
    { path: "/verify-email", name: "verify-email", component: VerifyEmailView },
    { path: "/password-recovery", name: "password-recovery", component: PasswordRecoveryView },
    { path: "/saved", name: "saved", component: SavedPlacesView, meta: { requiresAuth: true } },
    { path: "/privacy", name: "privacy", component: PrivacySettingsView },
    { path: "/report", name: "report", component: ReportView, meta: { requiresAuth: true } },
    { path: "/reputation", name: "reputation", component: ReputationView, meta: { requiresAuth: true } },
    { path: "/notification-settings", name: "notification-settings", component: NotificationSettingsView, meta: { requiresAuth: true } },
  ],
});

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth === true) {
    requireAuth(to, from, next);
    return;
  }
  next();
});
