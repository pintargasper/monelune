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

Open [http://localhost:4200](http://localhost:4200). The backend services must be running for media data and account features to work. See the [backend README](../backend/README.md).

## Project layout

- `src/app/pages` contains the main views, including Discover, Library and Media Details
- `src/app/core` contains routing-related layout, services and application configuration
- `src/app/shared` contains reusable components, directives and styles
- `public` contains static images, icons and the web manifest

API base URLs are configured in `src/app/core/config/IApiConfig.ts`.

## Commands

```bash
npm start
npm run build
npm test
npm run watch
```

The production build is written to `dist/monelune`. For a development build, run `npm run build -- --configuration development`.

See the [project README](../README.md) for the full setup.
