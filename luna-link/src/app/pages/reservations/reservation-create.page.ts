import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ReservationService } from '../../services/reservation.service';
import { UiService } from '../../shared/services/ui.service';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-reservation-create',
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/reservations"></ion-back-button>
        </ion-buttons>
        <ion-title>Nova Reserva</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-section">
          <h3>Selecione o Espaço</h3>
          
          <ion-list lines="none">
            <ion-radio-group formControlName="spaceId">
              <ion-item class="space-option" [class.selected]="form.get('spaceId')?.value === 1">
                <div class="space-icon" style="background: #e3f2fd;">
                  <ion-icon name="people-outline" style="color: #1976d2;"></ion-icon>
                </div>
                <ion-label>
                  <h2>Salão de Festas</h2>
                  <p>Para eventos e reuniões</p>
                </ion-label>
                <ion-radio slot="end" value="1"></ion-radio>
              </ion-item>

              <ion-item class="space-option" [class.selected]="form.get('spaceId')?.value === 2">
                <div class="space-icon" style="background: #fff3e0;">
                  <ion-icon name="flame-outline" style="color: #f57c00;"></ion-icon>
                </div>
                <ion-label>
                  <h2>Churrasqueira</h2>
                  <p>Para confraternizações</p>
                </ion-label>
                <ion-radio slot="end" value="2"></ion-radio>
              </ion-item>

              <ion-item class="space-option" [class.selected]="form.get('spaceId')?.value === 3">
                <div class="space-icon" style="background: #e8f5e9;">
                  <ion-icon name="fitness-outline" style="color: #388e3c;"></ion-icon>
                </div>
                <ion-label>
                  <h2>Academia</h2>
                  <p>Equipamentos de ginástica</p>
                </ion-label>
                <ion-radio slot="end" value="3"></ion-radio>
              </ion-item>

              <ion-item class="space-option" [class.selected]="form.get('spaceId')?.value === 4">
                <div class="space-icon" style="background: #f3e5f5;">
                  <ion-icon name="football-outline" style="color: #7b1fa2;"></ion-icon>
                </div>
                <ion-label>
                  <h2>Campo de Futebol</h2>
                  <p>Quadra poliesportiva</p>
                </ion-label>
                <ion-radio slot="end" value="4"></ion-radio>
              </ion-item>
            </ion-radio-group>
          </ion-list>
        </div>

        <div class="form-section">
          <h3>Selecione a Data</h3>
          
          <ion-item>
            <ion-icon slot="start" name="calendar-outline"></ion-icon>
            <ion-input 
              formControlName="date"
              type="date"
              [min]="minDate"
              placeholder="Selecione a data">
            </ion-input>
          </ion-item>
        </div>

        <div *ngIf="isCheckingAvailability" class="availability-check">
          <ion-spinner name="dots"></ion-spinner>
          <span>Verificando disponibilidade...</span>
        </div>

        <div *ngIf="showAvailabilityResult !== null" class="availability-result" [class.available]="showAvailabilityResult" [class.unavailable]="!showAvailabilityResult">
          <ion-icon [name]="showAvailabilityResult ? 'checkmark-circle' : 'close-circle'"></ion-icon>
          <span>{{ showAvailabilityResult ? 'Data disponível!' : 'Data já reservada' }}</span>
        </div>

        <div class="form-actions">
          <ion-button 
            expand="block" 
            type="submit" 
            [disabled]="form.invalid || isSubmitting || (showAvailabilityResult === false)"
            class="submit-button">
            <ion-spinner *ngIf="isSubmitting" name="crescent"></ion-spinner>
            <span *ngIf="!isSubmitting">Solicitar Reserva</span>
          </ion-button>
        </div>
      </form>
    </ion-content>
  `,
  styles: [`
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
    
    .space-option {
      --background: #ffffff;
      --border-radius: 12px;
      margin-bottom: 8px;
      border-radius: 12px;
      --padding-start: 12px;
      --padding-end: 12px;
      --inner-padding-end: 0;
    }
    
    .space-option.selected {
      --background: var(--ion-color-tertiary);
      --background: rgba(255, 167, 72, 0.1);
    }
    
    .space-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;
    }
    
    .space-icon ion-icon {
      font-size: 24px;
    }
    
    .space-option ion-label h2 {
      font-size: 15px;
      font-weight: 600;
      color: var(--ion-color-dark);
      margin: 0;
    }
    
    .space-option ion-label p {
      font-size: 12px;
      color: var(--ion-color-medium);
      margin: 2px 0 0 0;
    }
    
    ion-item[formControlName="date"] {
      --background: var(--ion-color-light);
      --border-radius: 12px;
    }
    
    .availability-check {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 16px;
      color: var(--ion-color-medium);
      font-size: 14px;
    }
    
    .availability-result {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 16px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 16px;
    }
    
    .availability-result.available {
      background: rgba(45, 211, 111, 0.15);
      color: var(--ion-color-success);
    }
    
    .availability-result.unavailable {
      background: rgba(130, 0, 0, 0.1);
      color: var(--ion-color-danger);
    }
    
    .availability-result ion-icon {
      font-size: 20px;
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
export class ReservationCreatePage {
  private fb = inject(FormBuilder);
  private reservationService = inject(ReservationService);
  private router = inject(Router);
  private uiService = inject(UiService);

  form: FormGroup = this.fb.group({
    spaceId: [null, [Validators.required]],
    date: ['', [Validators.required]]
  });

  isSubmitting = false;
  isCheckingAvailability = false;
  showAvailabilityResult: boolean | null = null;

  get minDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.isSubmitting = true;
    const { spaceId, date } = this.form.value;

    this.reservationService.create({ 
      spaceId: parseInt(spaceId), 
      date 
    }).pipe(
      catchError(error => {
        this.uiService.showError(error.error?.message || 'Erro ao criar reserva');
        return of(null);
      })
    ).subscribe(async (result) => {
      this.isSubmitting = false;
      if (result) {
        await this.uiService.showSuccess('Reserva solicitada com sucesso!');
        this.router.navigate(['/tabs/reservations']);
      }
    });
  }
}
