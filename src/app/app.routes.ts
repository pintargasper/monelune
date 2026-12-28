import { Routes } from '@angular/router';
import { Landing } from './pages/landing/landing';
import { Media } from './pages/media/media';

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
    path: '**',
    redirectTo: '',
  },
];
