# Umbrel dashboard integration (staged, not installed)

The dashboard card launches the separate authenticated HTTPS LAN app in a new
browser tab. It never receives Firebase tokens or the LAN password and does
not run the model. Start and verify the LAN Compose service first (root README). The dashboard
card is optional; the app works directly from the approved HTTPS URL.

This directory is prepared in the layout of the
[official community store example](https://github.com/getumbrel/umbrel-community-app-store).
A one-click store is not published. To add a dashboard card, an Umbrel admin
must bring the source and this store directory onto the server through their
chosen private deployment route, then test the store's local image flow for the
installed umbrelOS version. This example store is named Atelier and should not
be substituted for an existing store or overwrite any of its apps.

The template references a locally built image. On the Umbrel Docker host,
from the current, fixed source checkout (v0.4.20 or later), build the local
launcher image with `docker build -t openjarvis-api-edition:local .`. The
launcher template uses only this local tag and does not pull it. On future
updates, rebuild this tag before restarting the dashboard card. Create the app-specific
`${APP_DATA_DIR}/data/launcher.env` with just
`JARVIS_LAN_URL=https://your-real-lan-hostname:8196` before starting the card.
`${APP_DATA_DIR}` is set by Umbrel for this app. Reserve an unused dashboard
port (template 8197). If the installed Umbrel updater insists on pulling images,
the packaging path needs an approved container registry or another supported
local install method; do not switch to a public registry without approval.
The Compose LAN install does not require publishing this image.

Metadata links point to the upstream project and Umbrel documentation. Replace
them and add an icon URL for this edition if a community store is later
approved for distribution. Do not put keys, passwords, real LAN details or
TLS private keys in the community store.
