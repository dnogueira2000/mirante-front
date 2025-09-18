import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { EventService } from '../../../../core/services/event.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Event } from '../../../../core/models/event.model';

@Component({
  selector: 'app-event-details',
  templateUrl: './event-details.component.html',
  styleUrls: ['./event-details.component.scss']
})
export class EventDetailsComponent implements OnInit {
  event: Event | null = null;
  loading = false;
  error: string | null = null;
  deleting = false;
  eventId: number;

  constructor(
    private eventService: EventService,
    private notificationService: NotificationService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.eventId = Number(this.route.snapshot.paramMap.get('id'));
  }

  ngOnInit(): void {
    if (this.eventId) {
      this.loadEvent();
    } else {
      this.error = 'ID do evento não encontrado.';
    }
  }


  private loadEvent(): void {
    this.loading = true;
    this.error = null;

    this.eventService.getEventById(this.eventId).subscribe({
      next: (event: Event) => {
        this.event = event;
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message;
        this.loading = false;
        this.notificationService.showError('Erro ao carregar evento', error.message);
      }
    });
  }


  deleteEvent(): void {
    if (!this.event?.id) return;

    const confirmDelete = confirm(`Tem certeza que deseja excluir o evento "${this.event.title}"? Esta ação não pode ser desfeita.`);
    if (!confirmDelete) return;

    this.deleting = true;

    this.eventService.deleteEvent(this.event.id).subscribe({
      next: () => {
        this.notificationService.showSuccess('Evento excluído', 'O evento foi excluído com sucesso.');
        this.router.navigate(['/events']);
      },
      error: (error) => {
        this.deleting = false;
        this.notificationService.showError('Erro ao excluir evento', error.message);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/events']);
  }

  editEvent(): void {
    if (this.event?.id) {
      this.router.navigate(['/events', this.event.id, 'edit']);
    }
  }

  formatDateTime(dateTime: string): { date: string; time: string } {
    const date = new Date(dateTime);
    
    return {
      date: date.toLocaleDateString('pt-BR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      })
    };
  }

  formatDescription(description: string): string[] {
    return description.split('\n').filter(line => line.trim().length > 0);
  }
}
