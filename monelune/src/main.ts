import { loadApiConfig } from './app/core/config/api.config';

async function startApplication(): Promise<void> {
  await loadApiConfig();
  const [{ bootstrapApplication }, { appConfig }, { App }] = await Promise.all([
    import('@angular/platform-browser'),
    import('./app/app.config'),
    import('./app/app')
  ]);
  await bootstrapApplication(App, appConfig);
}

startApplication().catch((error: unknown): void => console.error('Monelune could not start', error));
