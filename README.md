# abdullah-frontend

Task Manager frontend (D4.2): static HTML/CSS/JS served by Nginx in a Docker container. Nginx proxies `/api/` to the backend, so the browser only talks to the frontend server.

Related repos: `abdullah-infra`, `abdullah-ansible`, `abdullah-backend`.

## Files
`index.html`, `style.css`, `app.js` (UI), `default.conf.template` (Nginx config, `BACKEND_URL` is substituted at start), `Dockerfile`, `Jenkinsfile`.

## Prerequisites
- Docker (to run locally)
- For the pipeline: the DevOps Jenkins from `abdullah-ansible` and the frontend EC2 from `abdullah-infra` (Docker is installed there by user_data)

## Run locally
```bash
docker build -t task-frontend .
docker run -p 8080:80 -e BACKEND_URL=http://<backend>:5000 task-frontend
```
Open `http://localhost:8080`.

## Pipeline (Jenkinsfile)
Create a Jenkins Pipeline job from this repo with **Poll SCM** (`H/2 * * * *`).
Stages: checkout, validate, deploy to the frontend EC2 over SSH (rsync, `docker build`, `docker run`), smoke test with `curl` (expects HTTP 200).

Why polling and not a webhook: the Jenkins port (8080) is open only to the owner's IP, so GitHub cannot call it. Polling is allowed by the brief.

## Jenkins credentials needed (names only)
- `ec2-ssh-key` (SSH username with private key, user `ubuntu`)
- `frontend-host` (Secret text)
- `backend-url` (Secret text, `http://<backend-private-ip>:5000`)
