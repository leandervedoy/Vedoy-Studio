# Vedøy Studio på Gigahost

Denne leveransen kjører nettsted, ordremottak og PostgreSQL på den dedikerte serveren. Når en kunde sender skjemaet på `/tjenester/hosting-og-domene`, lagrer `POST /api/hosting-requests` bestillingen direkte i den lokale PostgreSQL-databasen. API-et feiler lukket dersom databasen ikke er tilgjengelig.

## Klargjøring på serveren

1. Installer Docker Engine og Docker Compose-plugin for Ubuntu.
2. Klon dette repoet til `/opt/vedoy-studio`.
3. Kopier `deploy/gigahost/env.production.example` til `.env.production` og fyll inn sterke, unike verdier.
4. Pek `A`-postene for `vedoystudio.no` og `www.vedoystudio.no` til serverens offentlige IPv4-adresse før oppstart. Caddy henter deretter TLS-sertifikater automatisk.
5. Tillat bare TCP 80 og 443 offentlig. PostgreSQL og Next.js er kun tilgjengelige på Docker-nettverket.
6. Start med `docker compose --env-file .env.production -f compose.production.yml up -d --build`.

## Kontroller før åpning

```bash
curl -fsS https://www.vedoystudio.no/api/health
docker compose --env-file .env.production -f compose.production.yml ps
docker compose --env-file .env.production -f compose.production.yml logs --tail=100 app migrate
```

En testordre må vises under `/studio/requests` og i `hosting_requests` før siden markedsføres som åpen for bestillinger. Ikke aktiver Stripe Checkout uten ferdig live-konto, webhook-signering og en separat ende-til-ende-test.
