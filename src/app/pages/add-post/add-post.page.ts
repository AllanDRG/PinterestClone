import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PostsService } from '../../services/posts.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  selector: 'app-add-post',
  template: `
  <section class="page-container">
    <div class="form-container">
      <header class="topbar">
        <a class="btn-outline" routerLink="/">← Volver</a>
        <button class="btn" (click)="save()" [disabled]="submitDisabled()">Guardar</button>
      </header>

      <div class="form-layout">
        <div class="preview-area">
          <div class="mode">
            <label>
              <input type="radio" name="mode" value="url" [checked]="mode() === 'url'" (change)="setMode('url')">
              Usar URL
            </label>
            <label>
              <input type="radio" name="mode" value="file" [checked]="mode() === 'file'" (change)="setMode('file')">
              Subir archivo
            </label>
          </div>

          <ng-container *ngIf="mode() === 'url'">
            <label>URL de la imagen</label>
            <input formControlName="imageUrl" placeholder="https://..." />
          </ng-container>

          <ng-container *ngIf="mode() === 'file'">
            <label>Archivo (png/jpg, máx {{(maxKB)}} KB)</label>
            <input type="file" accept="image/*" (change)="onFile($event)" />
          </ng-container>

          <div class="preview" *ngIf="form.value.imageUrl || filePreview()">
            <img [src]="form.value.imageUrl || filePreview()" alt="preview" />
          </div>
          <div class="preview-placeholder" *ngIf="!form.value.imageUrl && !filePreview()">
            <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="#555555"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z"/></svg>
            <span>Tu vista previa aparecerá aquí</span>
          </div>
          <p class="error" *ngIf="errorMsg">{{ errorMsg }}</p>
        </div>
        
        <div class="details-area" [formGroup]="form">
          <h2>Nuevo Post</h2>
          <label>Título
            <input formControlName="title" placeholder="Añade un título..." />
          </label>
          <label>Descripción
            <textarea rows="5" formControlName="description" placeholder="Cuenta más sobre este post..."></textarea>
          </label>
          <p class="hint" *ngIf="mode() === 'file'">
            Se guardará como <b>Data URL (base64)</b> en la base de datos (solo para demo).
          </p>
        </div>
      </div>
    </div>
  </section>
  `,
  styles: [`
  /* Contenedor de página gris (desde styles.scss) */
  .page-container {
    padding: 20px;
  }
  
  /* Contenedor de formulario blanco con sombra */
  .form-container { 
    max-width: 900px; 
    margin: 0 auto; 
    background: #fff; 
    border-radius: 16px; 
    box-shadow: 0 4px 12px rgba(0,0,0,.08);
    border: 1px solid rgba(0,0,0,.06);
    padding: 20px 30px;
  }
  
  .topbar { 
    display:flex; 
    justify-content:space-between; 
    align-items:center; 
    margin-bottom: 25px; 
    padding-bottom: 20px;
    border-bottom: 1px solid #eee;
  }
  
  /* Layout de dos columnas */
  .form-layout {
    display: grid;
    grid-template-columns: 1fr 1.2fr;
    gap: 30px;
  }
  /* En pantallas pequeñas, pasa a una columna */
  @media (max-width: 768px) {
    .form-layout {
      grid-template-columns: 1fr;
    }
  }

  .preview-area {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .details-area {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  h2 { 
    font-weight: 700; 
    color: #111; 
    font-size: 24px;
    margin: 0;
  }
  
  label {
    font-weight: 600;
    color: #333;
    font-size: 14px;
  }

  input[type="text"], 
  input[type="file"],
  textarea { 
    width:100%; 
    padding:10px 12px; 
    border-radius:10px; 
    border:1px solid #ddd; 
    outline:none;
    font-size: 14px;
    margin-top: 6px;
    box-sizing: border-box; /* Previene desbordamiento */
  }
  input[type="text"]:focus,
  textarea:focus {
    border-color: #bbb;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.2);
  }

  /* Botón Principal (Rojo) */
  .btn { 
    background:#e60023; 
    color:#fff; 
    padding:10px 14px; 
    border-radius:10px; 
    border:0; 
    cursor:pointer;
    font-weight: 600;
    transition: background 0.2s ease;
  }
  .btn:hover {
    background: #ad001a;
  }
  .btn:disabled {
    background: #efefef;
    color: #999;
    cursor: not-allowed;
  }

  /* Botón "Volver" */
  .btn-outline { 
    border:1px solid #ccc; 
    padding: 8px 12px; 
    border-radius:999px; 
    text-decoration:none; 
    color:#333;
    background: #fff;
    font-weight: 600;
    transition: all 0.2s ease;
  }
  .btn-outline:hover {
    background: #f8f8f8;
    border-color: #aaa;
  }
  
  .mode { display:flex; gap:16px; align-items:center; }
  
  .preview { border:1px dashed #ccc; padding:10px; border-radius:12px; }
  .preview img { max-width: 100%; height: auto; display:block; border-radius:8px; }
  
  .preview-placeholder {
    border: 2px dashed #ddd;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 150px;
    color: #777;
    background: #fafafa;
  }
  .preview-placeholder span {
    font-size: 14px;
    margin-top: 10px;
  }
  
  .hint { font-size: 12px; color:#666; margin:0; font-weight: 400; }
  .error { color:#b00020; font-size: 13px; margin: 0; font-weight: 600; }
  `]
})
export class AddPostPage {
  private fb = inject(FormBuilder);
  private postsSvc = inject(PostsService);
  protected router = inject(Router);

  // Estado
  mode = signal<'url' | 'file'>('url');
  filePreview = signal<string | null>(null);
  fileDataUrl: string | null = null; 
  loading = false;
  errorMsg = '';
  maxKB = 300; 

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    imageUrl: ['', []], 
  });

  setMode(m: 'url' | 'file') {
    this.mode.set(m);
    this.filePreview.set(null);
    this.fileDataUrl = null;
    this.errorMsg = '';
    // Resetea los validadores y valores de ambos campos de imagen
    this.form.controls.imageUrl.setValue('');
    this.form.controls.imageUrl.clearValidators();

    if (m === 'url') {
      this.form.controls.imageUrl.addValidators([Validators.required, Validators.pattern(/^https?:\/\/.+/i)]);
    }
    this.form.controls.imageUrl.updateValueAndValidity();
  }

  onFile(ev: Event) {
    this.errorMsg = '';
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      this.filePreview.set(null);
      this.fileDataUrl = null;
      return;
    }

    const maxBytes = this.maxKB * 1024;
    if (file.size > maxBytes) {
      this.errorMsg = `Archivo demasiado grande. Máximo ${this.maxKB} KB para la demo.`;
      (ev.target as HTMLInputElement).value = '';
      this.filePreview.set(null);
      this.fileDataUrl = null;
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (!result.startsWith('data:image/')) {
        this.errorMsg = 'El archivo no parece ser una imagen válida.';
        return;
      }
      this.fileDataUrl = result;
      this.filePreview.set(result);
    };
    reader.onerror = () => {
      this.errorMsg = 'No se pudo leer el archivo.';
    };
    reader.readAsDataURL(file);
  }

  submitDisabled() {
    if (this.loading) return true;
    
    // Deshabilitado si el formulario base (título/desc) es inválido
    if (this.form.controls.title.invalid || this.form.controls.description.invalid) {
      return true;
    }
    
    // Lógica específica del modo
    if (this.mode() === 'url') {
      return this.form.controls.imageUrl.invalid;
    } else {
      return !this.fileDataUrl; // Deshabilitado si no hay archivo cargado
    }
  }

  save() {
    if (this.submitDisabled()) return;
    this.loading = true;
    this.errorMsg = '';

    const now = Date.now();
    const payload: any = {
      title: this.form.value.title?.trim(),
      description: this.form.value.description?.trim(),
      createdAt: now,
    };

    if (this.mode() === 'url') {
      payload.imageUrl = this.form.value.imageUrl;
    } else {
      if (!this.fileDataUrl) {
        this.loading = false;
        this.errorMsg = 'Selecciona una imagen válida.';
        return;
      }
      payload.imageData = this.fileDataUrl;
    }

    this.postsSvc.create(payload).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: (err) => {
        console.error('Error creando post', err);
        this.loading = false;
        this.errorMsg = 'No se pudo guardar. Revisa consola y reglas de Firebase.';
      }
    });
  }
}