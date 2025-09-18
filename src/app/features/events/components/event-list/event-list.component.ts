import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EventService } from '../../../../core/services/event.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Event, EventPage } from '../../../../core/models/event.model';

@Component({
  selector: 'app-event-list',
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.scss']
})
export class EventListComponent implements OnInit {
  events: Event[] = [];
  loading = false;
  error: string | null = null;
  
  //Paginação
  currentPage = 1;
  pageSize = 6;
  totalItems = 0;
  totalPages = 0;

  constructor(
    private eventService: EventService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading = true;
    this.error = null;

    const apiPage = this.currentPage - 1;

    this.eventService.getAllEvents(apiPage, this.pageSize).subscribe({
      next: (response: EventPage) => {
        this.events = response.content;
        this.totalItems = response.totalElements;
        this.totalPages = response.totalPages;
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message;
        this.loading = false;
        this.notificationService.showError('Erro ao carregar eventos', error.message);
      }
    });
  }

  //proxima pagina
  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadEvents();
  }

  navigateToNewEvent(): void {
    this.router.navigate(['/events/new']);
  }

  navigateToEventDetails(eventId: number): void {
    this.router.navigate(['/events', eventId]);
  }

  navigateToEditEvent(eventId: number): void {
    this.router.navigate(['/events', eventId, 'edit']);
  }

  deleteEvent(event: Event): void {
    if (!event.id) return;

    const confirmDelete = confirm(`Tem certeza que deseja excluir o evento "${event.title}"?`);
    if (!confirmDelete) return;

    this.eventService.deleteEvent(event.id).subscribe({
      next: () => {
        this.notificationService.showSuccess('Evento excluído', 'O evento foi excluído com sucesso.');
        this.loadEvents(); //recarrega a lista
      },
      error: (error) => {
        this.notificationService.showError('Erro ao excluir evento', error.message);
      }
    });
  }

  //formatar data e hora
  formatDateTime(dateTime: string): string {
    const date = new Date(dateTime);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  //limita texto
  truncateText(text: string | undefined, maxLength: number): string {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }
}
