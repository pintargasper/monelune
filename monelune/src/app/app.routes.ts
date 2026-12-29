import { Routes } from '@angular/router';

import { Landing } from './pages/landing/landing';
import { Media } from './pages/media/media';
import { SignIn } from './pages/auth/sign-in/sign-in';
import { Register } from './pages/auth/register/register';
import { Discover } from './pages/discover/discover';
import { AppLayout } from './core/layout/layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: Landing,
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: SignIn,
  },
  {
    path: 'register',
    component: Register,
  },

  {
    path: '',
    component: AppLayout,
    children: [
      {
        path: 'discover',
        component: Discover,
      },
      {
        path: 'movies',
        component: Media,
        data: {
          mediaType: 'movie',
        },
      },
      {
        path: 'tv-shows',
        component: Media,
        data: {
          mediaType: 'tv',
        },
      },
    ],
  },

  {
    path: '**',
    redirectTo: '',
  },
];
