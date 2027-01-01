import { Routes } from '@angular/router';
import { Landing } from './pages/landing/landing';
import { Media } from './pages/media/media';
import { SignIn } from './pages/auth/sign-in/sign-in';
import { Register } from './pages/auth/register/register';
import { Discover } from './pages/discover/discover';
import { Layout } from './core/layout/layout/layout';
import { guestGuard } from './core/guards/guest.guard';
import { authGuard } from './core/guards/auth.guard';
import { Settings } from './pages/settings/settings';
import { NotFound } from './pages/not-found/not-found';
import { Library } from './pages/library/library';
import { MediaDetails } from './pages/media-details/media-details';

export const routes: Routes = [
  {
    path: '',
    component: Landing,
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: SignIn,
    canActivate: [guestGuard]
  },
  {
    path: 'register',
    component: Register,
    canActivate: [guestGuard]
  },
  {
    path: '',
    component: Layout,
    children: [
      {
        path: 'discover',
        component: Discover
      },
      {
        path: 'discover/movie/:id',
        component: MediaDetails
      },
      {
        path: 'discover/tv/:id',
        component: MediaDetails
      },
      {
        path: 'movies',
        component: Media,
        data: {
          mediaType: 'movie'
        }
      },
      {
        path: 'tv-shows',
        component: Media,
        data: {
          mediaType: 'tv'
        }
      },
      {
        path: 'settings',
        component: Settings,
        canActivate: [authGuard]
      },
      {
        path: 'library',
        component: Library,
        canActivate: [authGuard]
      }
    ]
  },
  {
    path: 'not-found',
    component: NotFound,
  },
  {
    path: '**',
    redirectTo: '/not-found'
  }
];
