# Monelune Backend

The backend provides movie and TV data and manages personal collections and accounts. It is a Java 21, Spring Boot multi-module Gradle project.

## Modules

- `core` exposes media discovery, title details, library and rating endpoints. It integrates with TMDB and stores collection data in MariaDB
- `auth` handles account registration and sign-in

Each module has its own `src/main/resources/application.yaml` and Flyway migrations under `db/migration`.

## Database setup

Monelune uses separate MariaDB databases for the two services. Create them before starting the backend:

```sql
CREATE DATABASE monelune_auth
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE DATABASE monelune_core
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE USER 'monelune_auth'@'%' IDENTIFIED BY 'password';
GRANT SELECT, INSERT, UPDATE, DELETE ON `monelune_auth`.*TO 'monelune_auth'@'%';

CREATE USER 'monelune_auth_migration'@'%' IDENTIFIED BY 'password';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, ALTER, INDEX, REFERENCES ON `monelune_auth`.*TO 'monelune_auth_migration'@'%';

CREATE USER 'monelune_core'@'%' IDENTIFIED BY 'password';
GRANT SELECT, INSERT, UPDATE, DELETE ON `monelune_core`.*TO 'monelune_core'@'%';

CREATE USER 'monelune_core_migration'@'%' IDENTIFIED BY 'password';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, ALTER, INDEX, REFERENCES ON `monelune_core`.*TO 'monelune_core_migration'@'%';
```

Have the database administrator provision the accounts used by the applications and migrations. Use your own local credentials in the corresponding configuration files. Flyway applies the module migrations when each service starts.

## Local setup

Install Java 21 and make MariaDB available. The core service also needs TMDB API access. Keep local credentials out of version control.

For local development, the configuration files are already provided at:

- `config/auth/application-local.yaml` for `monelune_auth`
- `config/core/application-local.yaml` for `monelune_core`

Update the connection settings in these files to match your local MariaDB instance.

The modules import these files from outside the JAR. Configure the core service's TMDB settings locally as well. The current repository tracks the two local YAML paths, so avoid committing real credentials in them.

Start the services from the `backend` directory so the external files can be found. Restart the affected service after changing its local configuration. Database setting changes do not require rebuilding the JAR.

The imports also support running from the repository root or the individual module directory. Paths are resolved relative to the process working directory.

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
