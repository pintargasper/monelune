import { Routes } from '@angular/router';

import { Landing } from './pages/landing/landing';
import { Movies } from './pages/movies/movies';

export const routes: Routes = [
  {
    path: '',
    component: Landing,
  },
  {
    path: 'movies',
    component: Movies,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
