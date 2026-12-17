import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),      // ✅ Permet d'utiliser HttpClient dans les services
    provideRouter(routes)     // ✅ Active le routing
  ]
})
  .catch(err => console.error(err));