import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import LoginView from "../views/LoginView.vue";
import RegistrationView from "../views/RegistrationView.vue";
import PasswordRecoveryView from "../views/PasswordRecoveryView.vue";
import SavedPlacesView from "../views/SavedPlacesView.vue";
import PrivacySettingsView from "../views/PrivacySettingsView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/login", name: "login", component: LoginView },
    { path: "/register", name: "register", component: RegistrationView },
    { path: "/password-recovery", name: "password-recovery", component: PasswordRecoveryView },
    { path: "/saved", name: "saved", component: SavedPlacesView },
    { path: "/privacy", name: "privacy", component: PrivacySettingsView },
  ],
});
