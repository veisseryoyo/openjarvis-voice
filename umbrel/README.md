# Umbrel community package candidate

This prepares a catalog entry, local builds for the launcher and runtime,
and a dedicated Ollama service from the checked **v0.5.16** source commit.
The existing Yoyo catalog is the public distribution route. Version 0.5.10 reached a voice turn on an Umbrel; a real update to
0.5.16 is not yet verified.
The [pinned standalone install](https://github.com/veisseryoyo/openjarvis-voice/blob/92f80ea112a17cdac5e23cac2bc6ccf1abb41cdc/README.md) remains available.

From a Git checkout containing the v0.5.16 source commit, generate the candidate:

```sh
# Option A: prepare the one folder for the existing Yoyo catalog.
bash umbrel/make-store-package.sh yoyo /path/to/new-output
# Option B: prepare a separate store served only to the local NAS.
bash umbrel/make-store-package.sh jarvis-local /path/to/new-local-output
```

The Yoyo generator produces `yoyo-openjarvis/`. Merge **only that directory**
into a staging checkout if authorized. It does not replace the existing
Family Hub app or change the store. The existing Family Hub catalog is
public. The generated build context contains the pinned Jarvis source; do
not upload it to that catalog or a public image registry unless the owner
explicitly approves that audience and material. The launcher icon is
bundled and the listing uses the pinned public OpenJarvis icon. The live Yoyo store keeps its own approved icon. The versioned
runtime sits beneath Umbrel's whitelisted `hooks` directory so 2.0.1 picks up
new runtime source in place without copying over the live `data` directory.
There are no lifecycle hooks to run in that directory.

## Private loopback route (staged only)

A separate `jarvis-local` catalog avoids the public Yoyo repo. On an approved
Linux admin host with Git and Python 3, make the generated store a repository
and make a bare copy containing only the intended package. None of the
`data/` folders may contain the live TLS files, settings, weights or keys.

```sh
git -C /path/to/new-local-output init -b main
git -C /path/to/new-local-output add .
git -C /path/to/new-local-output commit -m 'Add private OpenJarvis package'
git clone --bare /path/to/new-local-output /safe/private/path/store.git
```

On the NAS itself, an authorized administrator can run the reviewed script
from the private checkout against the bare copy. It binds only to `127.0.0.1`,
rejects pushes and does not accept a remote interface. Add its printed URL
from **App Store → Community App Stores** on that same NAS. Keep the helper
running while the server reads the catalog; subsequent catalog refreshes need
it again. Do not expose the port, forward it, or put tokens in the store URL.
This is a tested Git transport, not a confirmed Umbrel install or an automated
action on anyone's NAS.

```sh
python3 umbrel/serve-local-store.py /safe/private/path/store.git
```

### Checks and limits

- [Umbrel's community template](https://github.com/getumbrel/umbrel-community-app-store)
  defines the store and prefixed app ID. In umbrelOS 2.0.1 the
  [catalog reader](https://github.com/getumbrel/umbrel/blob/2.0.1/packages/umbreld/source/modules/apps/app-repository.ts)
  clones without a GitHub authentication handler. The
  [installer](https://github.com/getumbrel/umbrel/blob/2.0.1/packages/umbreld/source/modules/apps/app.ts)
  pulls services with an explicit `image:` before running the app script.
  The candidate declares build directories for the two Jarvis services and
  a pinned official Ollama image. A Compose pull against a fake Docker API
  requested only Ollama. Real image builds and the on-device lifecycle remain
  open checks.
- Use the generated [setup guide template](store-package/SETUP.md) to prepare
  the actual private app data after installation. Keep the Umbrel login and
  Jarvis HTTPS login on. The dashboard has no voice endpoint. First-time setup
  still needs a trusted certificate, checked speech files and a model pull.
- The earlier Atelier card below only opens an
  existing install. Its local image tag is not a reliable install path on
  umbrelOS 2.0.1.

---

## Earlier Atelier dashboard template (historical, not installed)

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
