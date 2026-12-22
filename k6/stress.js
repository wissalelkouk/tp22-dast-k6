import http from "k6/http";
import { check, group, sleep } from "k6";

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const VUS = Number(__ENV.VUS || 20);
const TERMS = ["apple", "juice", "banana", "lemon", "orange", "melon", "carrot"];

export const options = {
  stages: [
    { duration: "30s", target: VUS },
    { duration: "1m", target: VUS },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_failed: [{ threshold: "rate<0.01", abortOnFail: true, delayAbortEval: "10s" }],
    http_req_duration: ["p(95)<500"],
    "http_req_duration{group:::recherche}": ["p(95)<300"],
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
    check(res, { "recherche 200": (r) => r.status === 200 });
  });
  sleep(Math.random() * 2);
}
