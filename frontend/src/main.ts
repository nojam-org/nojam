import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";
import { initReportQueue } from "./utils/reportQueue";
import "./assets/style.css";

createApp(App).use(router).mount("#app");

// Trasmette le segnalazioni accodate offline anche quando la rete è tornata
// mentre l'applicazione era chiusa, caso in cui l'evento "online" non scatta (AC-US009-03)
void initReportQueue();
