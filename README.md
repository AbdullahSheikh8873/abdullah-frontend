# abdullah-frontend

Task Manager frontend: static HTML/CSS/JS served by Nginx. Nginx proxies `/api/` to the backend.

## Run locally
```bash
docker build -t task-frontend .
docker run -p 8080:80 -e BACKEND_URL=http://<backend>:5000 task-frontend
```

## Pipeline (Jenkinsfile)
Checkout, validate, deploy to the frontend EC2 over SSH (rsync + docker build/run), smoke test with curl.

## Jenkins credentials needed (names only)
`ec2-ssh-key`, `frontend-host`, `backend-url`
