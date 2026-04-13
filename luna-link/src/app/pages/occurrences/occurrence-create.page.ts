import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { OccurrenceService } from '../../services/occurrence.service';
import { UiService } from '../../shared/services/ui.service';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-occurrence-create',
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/occurrences"></ion-back-button>
        </ion-buttons>
        <ion-title>Nova Ocorrência</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="warning-banner">
        <ion-icon name="warning-outline"></ion-icon>
        <div>
          <strong>Esta ação é irreversível</strong>
          <p>A ocorrência será notificada ao síndico imediatamente.</p>
        </div>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-section">
          <h3>Quando ocorreu?</h3>
          
          <ion-item>
            <ion-icon slot="start" name="calendar-outline"></ion-icon>
            <ion-label position="floating">Data e Hora</ion-label>
            <ion-input 
              formControlName="incidentDate"
              type="datetime-local"
              [max]="maxDateTime">
            </ion-input>
          </ion-item>
          <p class="field-hint">Não é permitido registrar ocorrências futuras</p>
        </div>

        <div class="form-section">
          <h3>Descreva o ocorrido</h3>
          
          <ion-textarea 
            formControlName="description"
            placeholder="Descreva detalhadamente o incidente..."
            [rows]="6"
            [counter]="true"
            [maxlength]="500">
          </ion-textarea>
          <p class="field-hint" *ngIf="form.get('description')?.errors?.['minlength']">
            Mínimo de 10 caracteres
          </p>
        </div>

        <div class="form-actions">
          <ion-button 
            expand="block" 
            type="submit" 
            [disabled]="form.invalid || isSubmitting"
            class="submit-button"
            color="danger">
            <ion-icon slot="start" name="alert-circle-outline"></ion-icon>
            <ion-spinner *ngIf="isSubmitting" name="crescent"></ion-spinner>
            <span *ngIf="!isSubmitting">Registrar Ocorrência</span>
          </ion-button>
        </div>
      </form>
    </ion-content>
  `,
  styles: [`
    .warning-banner {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 16px;
      background: rgba(130, 0, 0, 0.08);
      border-radius: 16px;
      border-left: 4px solid var(--ion-color-danger);
      margin-bottom: 24px;
    }
    
    .warning-banner ion-icon {
      font-size: 28px;
      color: var(--ion-color-danger);
      flex-shrink: 0;
    }
    
    .warning-banner strong {
      display: block;
      font-size: 14px;
      color: var(--ion-color-danger);
      margin-bottom: 4px;
    }
    
    .warning-banner p {
      margin: 0;
      font-size: 12px;
      color: var(--ion-color-medium);
    }
    
    .form-section {
      margin-bottom: 24px;
    }
    
    .form-section h3 {
      font-size: 14px;
      font-weight: 600;
      color: var(--ion-color-medium);
      margin: 0 0 12px 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    ion-item {
      --background: var(--ion-color-light);
      --border-radius: 12px;
      margin-bottom: 8px;
    }
    
    ion-textarea {
      --background: var(--ion-color-light);
      --border-radius: 12px;
      --padding-start: 16px;
      --padding-end: 16px;
      --padding-top: 16px;
      font-size: 16px;
      border-radius: 12px;
    }
    
    .field-hint {
      font-size: 12px;
      color: var(--ion-color-medium);
      margin: 4px 0 0 16px;
    }
    
    .field-hint[color="danger"] {
      color: var(--ion-color-danger);
    }
    
    .form-actions {
      margin-top: 32px;
    }
    
    .submit-button {
      --border-radius: 12px;
      height: 52px;
      font-weight: 600;
      font-size: 16px;
    }
  `],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule]
})
export class OccurrenceCreatePage {
  private fb = inject(FormBuilder);
  private occurrenceService = inject(OccurrenceService);
  private router = inject(Router);
  private uiService = inject(UiService);

  form: FormGroup = this.fb.group({
    incidentDate: ['', [Validators.required]],
    description: ['', [Validators.required, Validators.minLength(10)]]
  });

  isSubmitting = false;

  get maxDateTime(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.isSubmitting = true;
    const { incidentDate, description } = this.form.value;

    this.occurrenceService.create({
      description,
      incidentDate: new Date(incidentDate).toISOString()
    }).pipe(
      catchError(error => {
        const message = error.error?.validationErrors?.description || 
                       error.error?.validationErrors?.incidentDate ||
                       error.error?.message ||
                       'Erro ao registrar ocorrência';
        this.uiService.showError(message);
        return of(null);
      })
    ).subscribe(async (result) => {
      this.isSubmitting = false;
      if (result) {
        await this.uiService.showSuccess('Ocorrência registrada com sucesso!');
        this.router.navigate(['/tabs/occurrences']);
      }
    });
  }
}
