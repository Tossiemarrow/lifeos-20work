# LIFEOS — GitHub Pages deployment

This package is prepared for GitHub Pages branch deployment. It is a static HTML/CSS/JavaScript site; no build command is required.

## 1. Register the domain

Register `mylifeos.com` with a domain registrar (for example, Namecheap, Porkbun, Cloudflare Registrar, or another provider). The domain is not included with GitHub Pages and must be purchased separately. Availability and price must be checked at the registrar.

## 2. Create a GitHub repository

1. Sign in to https://github.com.
2. Create a new repository, for example `lifeos`.
3. For the simplest GitHub Free setup, make it **Public**.
4. Upload the CONTENTS of this folder to the repository root (not the enclosing folder). The root should contain `index.html`, `dashboard.html`, `css/`, `js/`, `CNAME`, and `.nojekyll`.
5. Commit the files to the `main` branch.

## 3. Enable GitHub Pages

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/(root)`, then click **Save**.
4. Under **Custom domain**, enter `mylifeos.com` and save. The repository already includes a matching `CNAME` file.

## 4. Configure DNS at your domain registrar

In the registrar's DNS management page, add these records. Remove conflicting A/AAAA/CNAME records for `@` or `www` first, if present.

| Type | Host / Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `YOUR-GITHUB-USERNAME.github.io` |

Replace `YOUR-GITHUB-USERNAME` with the GitHub account that owns the repository. If the registrar supports ALIAS/ANAME at the apex, GitHub documents that as an alternative to the four A records. Do not create a wildcard record.

DNS propagation can take up to 24 hours (sometimes longer depending on the provider).

## 5. Turn on HTTPS

After DNS resolves and GitHub has provisioned the certificate, return to **Settings → Pages** and enable **Enforce HTTPS**. It may take some time for this option to become available.

## 6. Test the site

- `https://mylifeos.com`
- `https://www.mylifeos.com`
- Open the dashboard and test tasks, habits, calendar, notes, money manager, and journal.

## Important product limitation

This version uses browser `localStorage`. Profiles and their data are stored only in the current browser on the current device. The profile selector is not secure authentication, and GitHub Pages does not provide a database or server-side login. Do not store sensitive financial or personal information in this prototype. Real multi-user accounts and cross-device sync require a backend/database and proper authentication.

## Updating the website

Edit the files locally, then commit and push changes to the `main` branch. GitHub Pages will publish the update automatically.
