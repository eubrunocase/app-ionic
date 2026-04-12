import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { catchError, finalize, of } from 'rxjs';

@Component({
  selector: 'app-login',
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>LunaLink</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="login-container">
        <div class="logo-section">
          <ion-icon name="business-outline" class="logo-icon"></ion-icon>
          <h1>Bem-vindo</h1>
          <p>Sistema de Gestão de Condomínios</p>
        </div>
        
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <ion-card>
            <ion-card-content>
              <ion-list lines="none">
                <ion-item>
                  <ion-input 
                    formControlName="email"
                    label="Email" 
                    labelPlacement="floating" 
                    type="email" 
                    placeholder="seu@email.com"
                    [errorText]="getErrorMessage('email')">
                  </ion-input>
                </ion-item>
                
                <ion-item>
                  <ion-input 
                    formControlName="password"
                    label="Senha" 
                    labelPlacement="floating" 
                    type="password" 
                    placeholder="Sua senha"
                    [errorText]="getErrorMessage('password')">
                  </ion-input>
                </ion-item>
              </ion-list>

              <ion-button 
                expand="block" 
                type="submit" 
                [disabled]="loginForm.invalid || isLoading"
                class="ion-margin-top">
                <ion-spinner *ngIf="isLoading" name="crescent"></ion-spinner>
                <span *ngIf="!isLoading">Entrar</span>
              </ion-button>
            </ion-card-content>
          </ion-card>
        </form>
      </div>
    </ion-content>
  `,
  styles: [`
    .login-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100%;
      padding: 20px;
    }
    
    .logo-section {
      text-align: center;
      margin-bottom: 32px;
    }
    
    .logo-icon {
      font-size: 80px;
      color: var(--ion-color-primary);
      margin-bottom: 16px;
    }
    
    h1 {
      font-size: 28px;
      font-weight: bold;
      margin: 0 0 8px 0;
      color: var(--ion-color-primary);
    }
    
    p {
      color: var(--ion-color-medium);
      margin: 0;
    }
    
    ion-card {
      width: 100%;
      max-width: 400px;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    
    ion-item {
      --background: var(--ion-color-light);
      --border-radius: 8px;
      margin-bottom: 12px;
    }
    
    ion-button {
      --border-radius: 8px;
    }
  `],
  standalone: true,
  imports: [IonicModule, ReactiveFormsModule, CommonModule]
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]]
  });

  isLoading = false;

  getErrorMessage(field: string): string {
    const control = this.loginForm.get(field);
    if (control?.hasError('required')) return 'Campo obrigatório';
    if (control?.hasError('email')) return 'Email inválido';
    if (control?.hasError('minlength')) return 'Mínimo 4 caracteres';
    return '';
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    const { email, password } = this.loginForm.value;

    this.authService.login({ email, password }).pipe(
      catchError(error => {
        console.error('Login failed:', error);
        return of(null);
      }),
      finalize(() => {
        this.isLoading = false;
      })
    ).subscribe(user => {
      if (user) {
        this.router.navigate(['/home']);
      }
    });
  }
}
