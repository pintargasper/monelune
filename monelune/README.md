# Monelune Frontend

The Angular application provides the responsive interface for browsing movies and TV shows, viewing title details and managing a personal library.

## Technology

- Angular 21 and TypeScript
- RxJS for asynchronous data flows
- SCSS, Bootstrap and Bootstrap Icons
- Angular Router and Reactive Forms

## Getting started

Install a Node.js version compatible with Angular 21 and npm. From this directory:

```bash
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). The core service runs on port `8081` and the account service on port `8082` by default. Prepare MariaDB and start both services using the [backend README](../backend/README.md).

## Project layout

- `src/app/pages` contains the main views, including Discover, Library and Media Details
- `src/app/core` contains routing-related layout, services and application configuration
- `src/app/shared` contains reusable components, directives and styles
- `public` contains static images, icons, the web manifest, runtime configuration, `robots.txt`, `llms.txt` and the ARD manifest

## Runtime configuration

Edit `public/config/config.json` to change the Core and Auth API URLs, endpoint paths or the TMDB image base URL. The application loads this file before starting.

For a deployed build, edit `config/config.json` relative to `index.html` (normally under `dist/monelune/browser`). Changes take effect on the next page load without rebuilding. Ensure the hosting server serves this file as JSON. The configuration is public, so do not put credentials in it.

## Commands

```bash
npm start
npm run build
npm test
npm run watch
```

The production browser build is written to `dist/monelune/browser`. For a development build, run `npx ng build --configuration=development`. Use `npm run production` for an explicit production build.

When deploying, serve the contents of `dist/monelune/browser`, including the hidden `.well-known` directory. Serve static files directly and use `index.html` as the fallback for application routes.

See the [project README](../README.md) for the full setup.
