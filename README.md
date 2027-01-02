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

1. Prepare the two MariaDB databases and local configuration as described in the [backend README](backend/README.md#database-setup)
2. From `backend`, start the services in separate terminals with `.\gradlew.bat :core:bootRun` and `.\gradlew.bat :auth:bootRun` on Windows. Use `./gradlew` on macOS/Linux
3. From `monelune`, run `npm ci` followed by `npm start`
4. Open [http://localhost:4200](http://localhost:4200)

The frontend defaults to the core API on port `8081` and the account API on port `8082`. Edit `monelune/public/config/config.json` to change the endpoints. See the [frontend README](monelune/README.md#runtime-configuration) for deployed builds.

See the [frontend README](monelune/README.md) for development commands and the application layout.

## Checks

Run `npm test` and `npm run build` from `monelune`. Run `./gradlew test` from `backend` on macOS/Linux or `.\gradlew.bat test` on Windows.

The frontend includes `llms.txt`, `robots.txt` and an ARD manifest under `/.well-known/ard.json`. These files are copied to the build output.
