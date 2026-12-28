import { Routes } from '@angular/router';
import { Landing } from './pages/landing/landing';
import { Media } from './pages/media/media';
import { SignIn } from './pages/auth/sign-in/sign-in';

export const routes: Routes = [
  {
    path: '',
    component: Landing,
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
  {
    path: 'login',
    component: SignIn,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
