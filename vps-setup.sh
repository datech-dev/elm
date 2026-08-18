#!/bin/bash
# ============================================================
# ELM Comms VPS Setup Script
# Server: 157.66.191.104 | Domain: elm.zetalink.cloud
# OS: Ubuntu 22.04 LTS
# ============================================================

set -e

DOMAIN="elm.zetalink.cloud"
WEBROOT="/var/www/elm-comms"
NGINX_CONF="/etc/nginx/sites-available/elm-comms"

echo "============================================================"
echo " ELM Comms Deployment Setup"
echo " Domain: $DOMAIN"
echo "============================================================"

# Step 1: Update system
echo ""
echo "[1/6] Updating system packages..."
apt-get update -qq && apt-get upgrade -y -qq

# Step 2: Install Nginx
echo ""
echo "[2/6] Installing Nginx..."
apt-get install -y -qq nginx

# Step 3: Install Certbot
echo ""
echo "[3/6] Installing Certbot for SSL..."
apt-get install -y -qq certbot python3-certbot-nginx

# Step 4: Create web root and set permissions
echo ""
echo "[4/6] Creating web root directory..."
mkdir -p "$WEBROOT/dist"
chown -R www-data:www-data "$WEBROOT"
chmod -R 755 "$WEBROOT"

# Step 5: Configure Nginx (initial HTTP-only for Certbot challenge)
echo ""
echo "[5/6] Writing initial Nginx config (HTTP)..."
cat > "$NGINX_CONF" << 'NGINX_EOF'
server {
    listen 80;
    listen [::]:80;
    server_name elm.zetalink.cloud;
    root /var/www/elm-comms/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
NGINX_EOF

# Enable site
ln -sf "$NGINX_CONF" /etc/nginx/sites-enabled/elm-comms
rm -f /etc/nginx/sites-enabled/default

# Test and reload Nginx
nginx -t && systemctl reload nginx

echo ""
echo "[6/6] Nginx is ready. Run certbot next (after DNS is set):"
echo ""
echo "  certbot --nginx -d $DOMAIN --non-interactive --agree-tos -m admin@zetalink.cloud"
echo ""
echo "============================================================"
echo " Setup complete! Upload your dist/ files and then run Certbot."
echo "============================================================"
