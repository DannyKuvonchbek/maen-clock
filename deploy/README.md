# MAEN Clock VPS deployment

Install these MAEN-only templates as additional services and a new Nginx vhost. Do not replace shared HaDiJaM services or its Nginx configuration.

## Layout and ports

- /var/www/maenwatch/production/{backend,frontend}: backend 127.0.0.1:1000, frontend 127.0.0.1:1001
- /var/www/maenwatch/staging/{backend,frontend}: backend 127.0.0.1:2000, frontend 127.0.0.1:2025
- Production Nginx routes maenwatch.site and its API paths to production services.
- Staging stays loopback-only. On the Mac, run:
  ssh -N -L 2025:127.0.0.1:2025 -L 2000:127.0.0.1:2000 Danny@179.197.240.195
  Then browse to http://localhost:2025.
- Copy the production/staging env examples from deploy/env, fill each MONGO_URL with a different database, and use different SESSION_SECRET/SECRET_TOKEN values in /etc/maenwatch/production-backend.env and /etc/maenwatch/staging-backend.env. Set both files to mode 600 and keep secrets out of Git.
- Production frontend build uses REACT_APP_API_URL=https://maenwatch.site. For staging, set REACT_APP_API_URL=http://localhost:2000 in that copy's ignored .env.production.local before building.
- Create each backend uploads directory before starting the service and make it writable by Danny. Uploads are relative to each backend working directory and remain separate.
- Production backend port 1000 is privileged; the unit grants only CAP_NET_BIND_SERVICE.
- Admin creation is disabled by default. For first-time provisioning only, set ADMIN_BOOTSTRAP_ENABLED=true in that environment file, create the MAEN admin once, then set it back to false and restart the backend. The backend also rejects creating another MAEN account after the first one exists.

## Rollout

1. Back up existing MAEN files, uploads, and the production database.
2. Install the service units and a new MAEN Nginx vhost; preserve all other sites.
3. Build backend and each frontend copy; configure distinct environment files.
4. Start staging and verify through the SSH tunnel; confirm it uses the staging database.
5. Validate the Nginx config, configure HTTPS for the MAEN domain, then start production.
6. Check service status, loopback listeners, and public HTTP/API responses.
