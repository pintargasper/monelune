# Monelune

Monelune is a responsive movie and TV discovery application. It brings title discovery, detailed information and a personal collection together in one interface.

## Features

- Browse trending, current, upcoming and top-rated titles
- Search and filter movies and TV shows in Discover
- View details, cast, crew, trailers and other videos
- Manage a personal library, watched titles and ratings
- Register and sign in to use the personal collection

## Project structure

| Directory | Description |
| --- | --- |
| [monelune](monelune/README.md) | Angular frontend, styled with SCSS and Bootstrap |
| [backend](backend/README.md) | Spring Boot services for media data and accounts |
| `backend/core` | Media discovery, details and personal collections |
| `backend/auth` | Account and sign-in service |

## Getting started

### Requirements

- Node.js compatible with Angular 21 and npm
- Java 21
- MariaDB for the backend services
- Access to the TMDB API for movie and TV data

### Run locally

1. Prepare the backend configuration and database as described in the [backend README](backend/README.md).
2. From `backend`, start the core and account services in separate terminals.
3. From `monelune`, run `npm ci` followed by `npm start`.
4. Open [http://localhost:4200](http://localhost:4200).

The frontend defaults to the core API on port `8081` and the account API on port `8082`. The endpoint configuration lives in `monelune/src/app/core/config/IApiConfig.ts`.

## Checks

Run `npm test` and `npm run build` from `monelune`. Run `./gradlew test` from `backend` on macOS/Linux or `.\gradlew.bat test` on Windows.
