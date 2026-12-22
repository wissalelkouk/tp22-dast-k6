// TP22 partie 5 : test de charge.
import http from "k6/http";
import { check, group, sleep } from "k6";

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";
const TERMS = ["apple", "juice", "banana", "lemon", "orange", "melon", "carrot"];

export const options = {
  // Montée à 20 VUs en 30 s, plateau de 1 min, descente en 30 s
  stages: [
    { duration: "30s", target: 20 },
    { duration: "1m", target: 20 },
    { duration: "30s", target: 0 },
  ],
  thresholds: {
    // Moins de 1 % d'échecs, avec arrêt immédiat du test si le seuil est franchi
    http_req_failed: [{ threshold: "rate<0.01", abortOnFail: true, delayAbortEval: "10s" }],
    http_req_duration: ["p(95)<500"],
    // Seuils par groupe
    "http_req_duration{group:::recherche}": ["p(95)<300"],
    "http_req_duration{group:::catalogue}": ["p(95)<500"],
  },
};

export default function () {
  group("catalogue", () => {
    const res = http.get(`${BASE_URL}/api/Products`);
    check(res, { "catalogue 200": (r) => r.status === 200 });
  });

  group("recherche", () => {
    const term = TERMS[Math.floor(Math.random() * TERMS.length)];
    const res = http.get(`${BASE_URL}/rest/products/search?q=${term}`);
    check(res, {
      "recherche 200": (r) => r.status === 200,
      "recherche JSON": (r) => (r.headers["Content-Type"] || "").includes("application/json"),
    });
  });

  sleep(Math.random() * 2);
}
