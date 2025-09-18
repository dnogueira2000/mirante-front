import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { EventService } from '../../../../core/services/event.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { Event } from '../../../../core/models/event.model';

@Component({
  selector: 'app-event-form',
  templateUrl: './event-form.component.html',
  styleUrls: ['./event-form.component.scss']
})
export class EventFormComponent implements OnInit {
  eventForm: FormGroup;
  loading = false;
  submitting = false;
  error: string | null = null;
  isEditMode = false;
  eventId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private notificationService: NotificationService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.eventForm = this.createForm();
  }

  ngOnInit(): void {
    this.checkEditMode();
  }

  /**
   * Cria o formulário reativo
   */
  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(1000)]],
      eventDateTime: ['', [Validators.required, this.futureDateValidator]],
      location: ['', [Validators.maxLength(200)]]
    });
  }

  private checkEditMode(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.eventId = Number(id);
      this.loadEvent();
    }
  }

  private loadEvent(): void {
    if (!this.eventId) return;

    this.loading = true;
    this.error = null;

    this.eventService.getEventById(this.eventId).subscribe({
      next: (event: Event) => {
        this.populateForm(event);
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message;
        this.loading = false;
        this.notificationService.showError('Erro ao carregar evento', error.message);
      }
    });
  }

  private populateForm(event: Event): void {
    const eventDate = new Date(event.eventDateTime);
    const formattedDate = this.formatDateForInput(eventDate);

    this.eventForm.patchValue({
      title: event.title,
      description: event.description || '',
      eventDateTime: formattedDate,
      location: event.location || ''
    });
  }

  private formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  private futureDateValidator(control: any) {
    if (!control.value) return null;
    
    const selectedDate = new Date(control.value);
    const now = new Date();
    
    return selectedDate > now ? null : { pastDate: true };
  }

  onSubmit(): void {
    if (this.eventForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formData = this.eventForm.value;

    const eventData: Event = {
      ...formData,
      eventDateTime: new Date(formData.eventDateTime).toISOString()
    };

    const operation = this.isEditMode 
      ? this.eventService.updateEvent(this.eventId!, eventData)
      : this.eventService.createEvent(eventData);

    operation.subscribe({
      next: (event: Event) => {
        const message = this.isEditMode ? 'Evento atualizado com sucesso!' : 'Evento criado com sucesso!';
        this.notificationService.showSuccess('Sucesso', message);
        this.router.navigate(['/events', event.id]);
      },
      error: (error) => {
        this.submitting = false;
        this.notificationService.showError('Erro ao salvar evento', error.message);
      }
    });
  }

  onCancel(): void {
    if (this.isEditMode && this.eventId) {
      this.router.navigate(['/events', this.eventId]);
    } else {
      this.router.navigate(['/events']);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.eventForm.controls).forEach(key => {
      const control = this.eventForm.get(key);
      control?.markAsTouched();
    });
  }

  hasFieldError(fieldName: string): boolean {
    const field = this.eventForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.eventForm.get(fieldName);
    if (!field || !field.errors) return '';

    const errors = field.errors;

    if (errors['required']) return 'Este campo é obrigatório.';
    if (errors['minlength']) return `Mínimo de ${errors['minlength'].requiredLength} caracteres.`;
    if (errors['maxlength']) return `Máximo de ${errors['maxlength'].requiredLength} caracteres.`;
    if (errors['pastDate']) return 'A data deve ser no futuro.';

    return 'Campo inválido.';
  }

  getCharacterCount(fieldName: string): number {
    const field = this.eventForm.get(fieldName);
    return field?.value?.length || 0;
  }
}
