#!/usr/bin/env bash
set -euo pipefail

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq nginx curl ca-certificates gnupg openssl

if ! command -v node >/dev/null 2>&1; then
  mkdir -p /etc/apt/keyrings
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg
  echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" >/etc/apt/sources.list.d/nodesource.list
  apt-get update -qq
  apt-get install -y -qq nodejs
fi

mkdir -p /var/www/lms-frontend

if [ -f /vagrant/lms-frontend/package.json ]; then
  cd /vagrant/lms-frontend
  npm ci --silent
  npm run build
  rm -rf /var/www/lms-frontend/*
  cp -r dist/* /var/www/lms-frontend/
elif [ -d /vagrant/lms-frontend/dist ]; then
  rm -rf /var/www/lms-frontend/*
  cp -r /vagrant/lms-frontend/dist/* /var/www/lms-frontend/
fi

# Generate self-signed certificate with SAN for local IP and .test domain
mkdir -p /etc/nginx/ssl
if [ ! -f /etc/nginx/ssl/lms-frontend.crt ] || [ ! -f /etc/nginx/ssl/lms-frontend.key ]; then
  openssl req -x509 -nodes -newkey rsa:2048 \
    -keyout /etc/nginx/ssl/lms-frontend.key \
    -out /etc/nginx/ssl/lms-frontend.crt \
    -days 365 \
    -subj "/CN=frontend.test" \
    -addext "subjectAltName=DNS:frontend.test,DNS:localhost,IP:192.168.56.10"
  chmod 600 /etc/nginx/ssl/lms-frontend.key
  chmod 644 /etc/nginx/ssl/lms-frontend.crt
fi

cat <<'EOF' >/etc/nginx/sites-available/lms-frontend
server {
    listen 80 default_server;
    server_name _;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl default_server;
    server_name _;

    ssl_certificate /etc/nginx/ssl/lms-frontend.crt;
    ssl_certificate_key /etc/nginx/ssl/lms-frontend.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /var/www/lms-frontend;
    index index.html;

    # SPA fallback for React Router routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Reverse proxy API calls to CentOS backend VM
    location /api/ {
        proxy_pass http://192.168.56.11:8080/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

rm -f /etc/nginx/sites-enabled/default
ln -sf /etc/nginx/sites-available/lms-frontend /etc/nginx/sites-enabled/lms-frontend
nginx -t
systemctl enable --now nginx
systemctl reload nginx
