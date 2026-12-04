# FreeRADIUS integration checklist

FreeRADIUS is the preferred cross-vendor authentication plane. This project does not silently assume it is configured. Configure a supported FreeRADIUS release with:

- SQL module connected to PostgreSQL (least-privilege DB account).
- NAS clients restricted by source IP and strong shared secrets.
- RADIUS accounting enabled on each NAS/router.
- CoA/Disconnect-Message enabled only on trusted management networks.
- User profile attributes for `Session-Timeout`, `Mikrotik-Rate-Limit` (MikroTik-specific), and vendor-specific quota/device policy as applicable.
- Captive portal credential resolver: user enters password only; resolver maps it to the internal account and submits the internal username/password pair to RADIUS.
- TLS/VPN or isolated network for management; never expose RADIUS management ports to the public internet.

Vendor-specific attributes differ. Validate on the actual NAS and firmware.
