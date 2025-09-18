import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { EventListComponent } from './components/event-list/event-list.component';
import { EventFormComponent } from './components/event-form/event-form.component';
import { EventDetailsComponent } from './components/event-details/event-details.component';

const routes: Routes = [
  {
    path: '',
    component: EventListComponent
  },
  {
    path: 'new',
    component: EventFormComponent
  },
  {
    path: ':id',
    component: EventDetailsComponent
  },
  {
    path: ':id/edit',
    component: EventFormComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EventsRoutingModule { }
