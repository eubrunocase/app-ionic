import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UiService } from '../../shared/services/ui.service';
import { catchError, finalize, of } from 'rxjs';

@Component({
  selector: 'app-login',
  template: `
    <ion-content class="login-content">
      <div class="login-container">
        <div class="logo-section">
          <div class="logo-icon">
            <ion-icon name="business-outline"></ion-icon>
          </div>
          <h1>LunaLink</h1>
          <p>Sistema de Gestão de Condomínios</p>
        </div>
        
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-card">
            <div class="form-title">
              <h2>Acesse sua conta</h2>
              <p>Informe suas credenciais para continuar</p>
            </div>

            <ion-item>
              <ion-icon slot="start" name="mail-outline"></ion-icon>
              <ion-input 
                formControlName="email"
                type="email"
                label="Email"
                labelPlacement="floating"
                placeholder="seu@email.com"
                autocomplete="email">
              </ion-input>
            </ion-item>
            <p class="error-text" *ngIf="showError('email')">
              {{ getErrorMessage('email') }}
            </p>

            <ion-item>
              <ion-icon slot="start" name="lock-closed-outline"></ion-icon>
              <ion-input 
                formControlName="password"
                [type]="showPassword ? 'text' : 'password'"
                label="Senha"
                labelPlacement="floating"
                placeholder="Sua senha"
                autocomplete="current-password">
              </ion-input>
              <ion-icon 
                slot="end" 
                [name]="showPassword ? 'eye-off-outline' : 'eye-outline'"
                (click)="togglePassword()"
                class="password-toggle">
              </ion-icon>
            </ion-item>
            <p class="error-text" *ngIf="showError('password')">
              {{ getErrorMessage('password') }}
            </p>

            <ion-button 
              expand="block" 
              type="submit" 
              [disabled]="form.invalid || isLoading"
              class="login-button">
              <ion-spinner *ngIf="isLoading" name="crescent"></ion-spinner>
              <span *ngIf="!isLoading">Entrar</span>
            </ion-button>
          </div>
        </form>

        <div class="footer">
          <p>Precisa de ajuda? Entre em contato com o síndico.</p>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .login-content {
    --background: linear-gradient(180deg, var(--ion-color-primary) 0%, #8B2500 100%);
    }

    .login-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100%;
      padding: 24px;
    }

    .logo-section {
      text-align: center;
      margin-bottom: 40px;
    }

    .logo-icon {
      width: 100px;
      height: 100px;
      background: rgba(255, 255, 255, 0.15);
      border-radius: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      backdrop-filter: blur(10px);
    }

    .logo-icon ion-icon {
      font-size: 56px;
      color: white;
    }

    .logo-section h1 {
      font-size: 32px;
      font-weight: 700;
      color: white;
      margin: 0 0 8px 0;
    }

    .logo-section p {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.8);
      margin: 0;
    }

    .form-card {
      width: 100%;
      max-width: 400px;
      background: white;
      border-radius: 24px;
      padding: 32px 24px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    }

    .form-title {
      text-align: center;
      margin-bottom: 24px;
    }

    .form-title h2 {
      font-size: 20px;
      font-weight: 600;
      color: var(--ion-color-dark);
      margin: 0 0 4px 0;
    }

    .form-title p {
      font-size: 13px;
      color: var(--ion-color-medium);
      margin: 0;
    }

    ion-item {
      --background: var(--ion-color-light);
      --border-radius: 12px;
      --padding-start: 12px;
      --padding-end: 12px;
      --inner-padding-end: 8px;
      margin-bottom: 8px;
    }

    ion-item:first-child {
      margin-top: 8px;
    }

    ion-icon {
      color: var(--ion-color-medium);
      margin-right: 8px;
    }

    .password-toggle {
      cursor: pointer;
      color: var(--ion-color-medium);
      font-size: 20px;
      padding: 8px;
    }

    .error-text {
      color: var(--ion-color-danger);
      font-size: 12px;
      margin: 0 0 8px 16px;
    }

    .login-button {
      margin-top: 24px;
      --border-radius: 12px;
      height: 52px;
      font-weight: 600;
      font-size: 16px;
    }

    .footer {
      margin-top: 32px;
      text-align: center;
    }

    .footer p {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.7);
      margin: 0;
    }
  `],
  standalone: true,
  imports: [IonicModule, ReactiveFormsModule, CommonModule]
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private uiService = inject(UiService);
  private router = inject(Router);

  form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]]
  });

  isLoading = false;
  showPassword = false;

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  showError(field: string): boolean {
    const control = this.form.get(field);
    return control ? control.invalid && (control.dirty || control.touched) : false;
  }

  getErrorMessage(field: string): string {
    const control = this.form.get(field);
    if (control?.hasError('required')) return 'Campo obrigatório';
    if (control?.hasError('email')) return 'Email inválido';
    if (control?.hasError('minlength')) return 'Mínimo 4 caracteres';
    return '';
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.isLoading = true;
    const { email, password } = this.form.value;

    this.authService.login({ email, password }).pipe(
      catchError(error => {
        const message = error.error?.message || 'Credenciais inválidas';
        this.uiService.showError(message);
        return of(null);
      }),
      finalize(() => {
        this.isLoading = false;
      })
    ).subscribe(user => {
      if (user) {
        this.router.navigate(['/tabs/home']);
      }
    });
  }
}
