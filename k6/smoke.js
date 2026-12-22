// TP22 partie 5 : test « smoke » (exemple complet) : 1 utilisateur, 30 s, vérifie que tout répond.
import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";

export const options = {
  vus: 1,
  duration: "30s",
  thresholds: {
    http_req_failed: ["rate<0.01"], // moins de 1 % d'erreurs
    http_req_duration: ["p(95)<800"], // 95 % des requêtes en moins de 800 ms
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/rest/products/search?q=apple`);
  check(res, {
    "statut 200": (r) => r.status === 200,
    "corps JSON": (r) => r.headers["Content-Type"]?.includes("application/json"),
  });
  sleep(1);
}
