# Monelune Backend

The backend provides movie and TV data and manages personal collections and accounts. It is a Java 21, Spring Boot multi-module Gradle project.

## Modules

- `core` exposes media discovery, title details, library and rating endpoints. It integrates with TMDB and stores collection data in MariaDB
- `auth` handles account registration and sign-in

Each module has its own `src/main/resources/application.yaml` and Flyway migrations under `db/migration`.

## Local setup

Install Java 21 and make MariaDB available. Configure the database connections for both modules in their application configuration. The core service also needs TMDB API access. Keep local credentials out of version control.

From the `backend` directory, start each service in a separate terminal:

```powershell
.\gradlew.bat :core:bootRun
.\gradlew.bat :auth:bootRun
```

On macOS/Linux, use `./gradlew` instead of `.\gradlew.bat`.

The frontend expects the core service at `http://localhost:8081` and the account service at `http://localhost:8082`.

## Useful commands

```powershell
.\gradlew.bat test
.\gradlew.bat :core:build
.\gradlew.bat :auth:build
```

The Gradle wrapper is included in the repository. See the [project README](../README.md) for the full application setup.
