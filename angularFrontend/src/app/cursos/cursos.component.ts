import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';

interface Curso {
  cursoId: number;
  nombre: string;
  descripcion: string;
  fechaInicio: string;
  fechaFin: string;
}

@Component({
  selector: 'app-cursos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './cursos.component.html',
  styleUrls: ['./cursos.component.css']
})
export class CursosComponent implements OnInit {
  cursos: Curso[] = [];
  form: FormGroup;
  loading = false;
  saving = false;
  error: string | null = null;
  success: string | null = null;
  showFormModal = false;
  showDeleteModal = false;
  modalMode: 'create' | 'edit' = 'create';
  selectedCurso: Curso | null = null;

  constructor(private api: ApiService, private fb: FormBuilder) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, Validators.maxLength(255)]],
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadCursos();
  }

  trackByCursoId(_: number, curso: Curso): number {
    return curso.cursoId;
  }

  loadCursos(): void {
    this.loading = true;
    this.api.get<Curso[]>('Cursos').subscribe({
      next: (cursos) => {
        this.cursos = cursos;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'No se pudo cargar la lista de cursos.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.modalMode = 'create';
    this.selectedCurso = null;
    this.form.reset({ nombre: '', descripcion: '', fechaInicio: '', fechaFin: '' });
    this.showFormModal = true;
    this.error = null;
    this.success = null;
  }

  openEditModal(curso: Curso): void {
    this.modalMode = 'edit';
    this.selectedCurso = { ...curso };
    this.form.reset({
      nombre: curso.nombre,
      descripcion: curso.descripcion,
      fechaInicio: this.toInputDate(curso.fechaInicio),
      fechaFin: this.toInputDate(curso.fechaFin)
    });
    this.showFormModal = true;
    this.error = null;
    this.success = null;
  }

  openDeleteModal(curso: Curso): void {
    this.selectedCurso = curso;
    this.showDeleteModal = true;
    this.error = null;
    this.success = null;
  }

  closeModals(): void {
    this.showFormModal = false;
    this.showDeleteModal = false;
    this.modalMode = 'create';
    this.selectedCurso = null;
  }

  submitForm(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { nombre, descripcion, fechaInicio, fechaFin } = this.form.value;
    if (new Date(fechaFin) < new Date(fechaInicio)) {
      this.error = 'La fecha de fin debe ser posterior o igual a la fecha de inicio.';
      return;
    }

    const payload: Curso = {
      cursoId: this.modalMode === 'edit' ? this.selectedCurso?.cursoId || 0 : 0,
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      fechaInicio: new Date(fechaInicio).toISOString(),
      fechaFin: new Date(fechaFin).toISOString()
    };

    this.saving = true;
    if (this.modalMode === 'create') {
      this.api.post<Curso, Curso>('Cursos', payload).subscribe({
        next: () => {
          this.success = 'Curso creado correctamente.';
          this.saving = false;
          this.closeModals();
          this.loadCursos();
        },
        error: (err) => {
          this.error = err.error?.error || 'No se pudo crear el curso.';
          this.saving = false;
        }
      });
    } else if (this.selectedCurso) {
      this.api.put<Curso, Curso>(`Cursos/${this.selectedCurso.cursoId}`, payload).subscribe({
        next: () => {
          this.success = 'Curso actualizado correctamente.';
          this.saving = false;
          this.closeModals();
          this.loadCursos();
        },
        error: (err) => {
          this.error = err.error?.error || 'No se pudo actualizar el curso.';
          this.saving = false;
        }
      });
    }
  }

  confirmDelete(): void {
    if (!this.selectedCurso) {
      return;
    }
    this.saving = true;
    this.api.delete<void>(`Cursos/${this.selectedCurso.cursoId}`).subscribe({
      next: () => {
        this.success = 'Curso eliminado correctamente.';
        this.saving = false;
        this.closeModals();
        this.loadCursos();
      },
      error: (err) => {
        this.error = err.error?.error || 'No se pudo eliminar el curso.';
        this.saving = false;
      }
    });
  }

  private toInputDate(value: string): string {
    if (!value) {
      return '';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return date.toISOString().slice(0, 10);
  }
}
