import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../services/api.service';

interface SummaryCard {
  title: string;
  value: number;
  icon: string;
  route: string;
  description: string;
  accent: 'primary' | 'success' | 'warning' | 'info';
}

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard-home.component.html',
  styleUrls: ['./dashboard-home.component.css']
})
export class DashboardHomeComponent implements OnInit {
  loading = false;
  error: string | null = null;
  summary: SummaryCard[] = [
    {
      title: 'Usuarios',
      value: 0,
      icon: 'bi-people',
      route: '/dashboard/usuarios',
      description: 'Personas con acceso a la plataforma',
      accent: 'primary'
    },
    {
      title: 'Cursos',
      value: 0,
      icon: 'bi-journal-bookmark',
      route: '/dashboard/cursos',
      description: 'Cursos disponibles para inscripcion',
      accent: 'success'
    },
    {
      title: 'Estudiantes',
      value: 0,
      icon: 'bi-mortarboard',
      route: '/dashboard/inscripciones',
      description: 'Estudiantes registrados en el sistema',
      accent: 'warning'
    },
    {
      title: 'Inscripciones',
      value: 0,
      icon: 'bi-card-checklist',
      route: '/dashboard/inscripciones',
      description: 'Inscripciones activas y completadas',
      accent: 'info'
    }
  ];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loading = true;
    forkJoin({
      usuarios: this.api.get<any[]>('Usuarios'),
      cursos: this.api.get<any[]>('Cursos'),
      estudiantes: this.api.get<any[]>('Estudiantes'),
      inscripciones: this.api.get<any[]>('Inscripciones')
    }).subscribe({
      next: ({ usuarios, cursos, estudiantes, inscripciones }) => {
        this.setValue('Usuarios', usuarios.length);
        this.setValue('Cursos', cursos.length);
        this.setValue('Estudiantes', estudiantes.length);
        this.setValue('Inscripciones', inscripciones.length);
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'No se pudo obtener el resumen.';
        this.loading = false;
      }
    });
  }

  private setValue(title: string, value: number): void {
    const card = this.summary.find((item) => item.title === title);
    if (card) {
      card.value = value;
    }
  }

  accentClass(accent: SummaryCard['accent']): string {
    switch (accent) {
      case 'success':
        return 'bg-success-subtle text-success';
      case 'warning':
        return 'bg-warning-subtle text-warning';
      case 'info':
        return 'bg-info-subtle text-info';
      default:
        return 'bg-primary-subtle text-primary';
    }
  }
}
