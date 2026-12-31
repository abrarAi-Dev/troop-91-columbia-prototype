# Troop 91 Columbia Website Prototype

One website home for Troop 91 in Columbia, South Carolina. This is a leader review prototype, not yet the official troop website.

## Why one site

The troop has two old domains:

- troop91bsa.com
- troop91bsa.org

The plan is one modern site, with troop91bsa.org as the main address after domain recovery and troop91bsa.com redirecting to it. Families should not have to guess which old page is current.

## How leaders edit content

Open `/admin/` on the published site and sign in with an approved GitHub account.

Leaders can edit:

- Main site details, meeting place, meeting time, who can join, and contact text
- Activities
- Adult leader listings
- Announcements
- Events

Each save commits the change to GitHub. GitHub Pages then republishes the site. The design stays locked in templates so editors can change content without breaking layout.

Before inviting editors:

1. Confirm who owns the repository long term.
2. Add at least two troop or committee owners.
3. Add the Scoutmaster and one backup editor as collaborators.
4. Test one announcement edit together.
5. Record domain, DNS, GitHub, and editor recovery details in troop committee records.

## Ownership rule

Do not leave the official site under one person personal account. Move this repository to a Troop 91, chartered organization, or council approved GitHub organization before official launch. Keep at least two owners so the troop never loses access when one leader steps away.

After transfer, update:

- `admin/config.yml` backend repo
- `admin/config.yml` site and display URLs
- GitHub Pages custom domain settings
- DNS records at the registrar

## Domain cutover checklist

1. Recover registrar access for both domains.
2. Export or screenshot every DNS record before changing anything.
3. Confirm email records for info@troop91bsa.org so mail does not break.
4. Turn on auto-renew and two-factor authentication.
5. Point troop91bsa.org to GitHub Pages.
6. Redirect troop91bsa.com to troop91bsa.org.
7. Enable HTTPS in GitHub Pages after DNS settles.
8. Remove the prototype banner, noindex meta tag, and robots disallow rule only after leader approval.
9. Archive the old site content before replacing it.

## Public content safety

This repository is public when hosted free on GitHub Pages. Never add:

- Youth last names with photos
- Youth phone numbers, emails, addresses, or school details
- Rosters or patrol lists
- Permission slips or health forms
- Financial records
- Private family information
- Passwords or account recovery details

Adult names and contact details belong on the public site only with permission. Photos need permission before posting.

## Local preview

Run a simple static server from this folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Files

- `index.html` page structure
- `assets/styles.css` design
- `assets/app.js` content rendering and mobile navigation
- `content/site.json` editable main content
- `content/announcements.json` editable announcements
- `content/events.json` editable events
- `admin/` Decap CMS leader editor

## Launch blockers

Confirm before official launch:

- Meeting day and time
- Boys troop and girls troop structure
- Chartered organization
- Scoutmaster and committee public contacts
- Registration cost wording
- Photo permission process
- Domain and email control
- Council and chartered organization approval
