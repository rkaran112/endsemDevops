# Cats vs Dogs - DevOps End Trimester

R.Karan, 5MCA-B, 2547241

| Folder | Contents |
|---|---|
| `app/` | Node.js app, tests, Dockerfile |
| `docker-compose.yml` | App + MongoDB (network and volume) |
| `k8s/` | Deployment, Service, ConfigMap, Secret, Job, CronJob |
| `helm/` | Helm chart |
| `.github/workflows/` | CI/CD pipeline |
| `monitoring/` | Prometheus, Alertmanager, Grafana |

Docker Hub: https://hub.docker.com/r/rkaran11/cats-vs-dogs

Run locally: `docker compose up -d --build`, then open http://localhost:3000
