import { Routes } from '@angular/router';
import { HomeComponent } from './home/home';
import { JsonCheckerComponent } from './json-checker/json-checker';
import { ImageComparisonComponent } from './image-comparison/image-comparison';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'json-checker', component: JsonCheckerComponent },
  { path: 'image-comparison', component: ImageComparisonComponent },
  { path: '**', redirectTo: '' }
];
