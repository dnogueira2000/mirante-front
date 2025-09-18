import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { EventsRoutingModule } from './events-routing.module';

import { EventListComponent } from './components/event-list/event-list.component';
import { EventFormComponent } from './components/event-form/event-form.component';
import { EventDetailsComponent } from './components/event-details/event-details.component';

@NgModule({
  declarations: [
    EventListComponent,
    EventFormComponent,
    EventDetailsComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    SharedModule,
    EventsRoutingModule
  ]
})
export class EventsModule { }
