import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostsService } from '../../services/posts.service';
import { Post } from '../../interfaces/post';
import { PostCardComponent } from '../../components/post-card/post-card.component';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, PostCardComponent, RouterLink],
  selector: 'app-gallery',
  template: `
  <div class="page-wrapper">
    
    <section class="container">
      <header class="main-header">
        <h1>APInterest</h1> <div class="actions">
          <input
            class="search"
            type="search"
            placeholder="Buscar por título o descripción..."
            (input)="onSearch($event)"
          />
          <a class="btn" routerLink="/add">+ Nuevo</a>
        </div>
      </header>

      <div class="masonry">
        @for (post of postsFiltered(); track post.id) {
          <app-post-card [post]="post"></app-post-card>
        }
      </div>
    </section>

    <div class="bubbles-container">
      <i class="bubble"></i>
      <i class="bubble"></i>
      <i class="bubble"></i>
      <i class="bubble"></i>
      <i class="bubble"></i>
      <i class="bubble"></i>
      <i class="bubble"></i>
      <i class="bubble"></i>
      <i class="bubble"></i>
      <i class="bubble"></i>
    </div>
    
  </div>
  `,
  styles: [`
  /* El wrapper de la página se asegura de que las burbujas 
     estén contenidas y detrás del contenido */
  .page-wrapper {
    position: relative;
    overflow: hidden; /* Muy importante */
  }

  /* El .container ahora debe estar POR ENCIMA de las burbujas */
  .container { 
    max-width: 1400px; 
    margin: 0 auto; 
    padding: 20px;
    position: relative; /* Clave */
    z-index: 2;      /* Clave */
  }

  /* --- Estilos del Header (Sin cambios) --- */
  .main-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 15px;
    margin-bottom: 25px;
  }
  .main-header h1 { 
    color: #e60023; 
    font-weight: 700;
    font-size: 2.5rem;
    margin: 0;
  }
  .actions { 
    display:flex; 
    gap: 10px; 
    align-items:center;
    width: 100%;
    max-width: 600px;
  }
  .search {
    flex-grow: 1; 
    padding: 10px 15px;
    border-radius: 999px; 
    border: 1px solid #ddd;
    outline: none; 
    background: #fff; 
    font-size: 16px;
  }
  .search:focus {
    border-color: #bbb;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.2);
  }
  .btn { 
    background:#e60023; color:#fff; padding:10px 16px; 
    border-radius:999px; text-decoration:none; border:0; 
    cursor:pointer; font-weight: 600; font-size: 16px;
    transition: background 0.2s ease;
    white-space: nowrap;
  }
  .btn:hover { background: #ad001a; }
  
  /* --- Estilos de Masonry (Sin cambios) --- */
  .masonry { column-count: 1; column-gap: 16px; }
  @media (min-width: 600px) { .masonry { column-count: 2; } }
  @media (min-width: 900px) { .masonry { column-count: 3; } }
  @media (min-width: 1200px){ .masonry { column-count: 4; } }
  @media (min-width: 1500px){ .masonry { column-count: 5; } }


  /* * ======================================
   * ESTILOS DEL CONTENEDOR DE BURBUJAS
   * ======================================
   */
  .bubbles-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1; /* Detrás del .container */
    overflow: hidden;
  }
  
  /* Aquí le damos a cada burbuja (<i>) un tamaño, 
     posición y velocidad aleatorios */
  
  .bubbles-container i:nth-child(1) {
    left: 10%;
    width: 80px; height: 80px;
    animation-duration: 25s; /* Velocidad */
    animation-delay: 0s;      /* Comienzo */
  }
  .bubbles-container i:nth-child(2) {
    left: 20%;
    width: 20px; height: 20px;
    animation-duration: 15s;
    animation-delay: 2s;
  }
  .bubbles-container i:nth-child(3) {
    left: 30%;
    width: 50px; height: 50px;
    animation-duration: 30s;
    animation-delay: 5s;
  }
  .bubbles-container i:nth-child(4) {
    left: 40%;
    width: 60px; height: 60px;
    animation-duration: 22s;
    animation-delay: 1s;
  }
  .bubbles-container i:nth-child(5) {
    left: 50%;
    width: 30px; height: 30px;
    animation-duration: 40s;
    animation-delay: 7s;
  }
  .bubbles-container i:nth-child(6) {
    left: 60%;
    width: 90px; height: 90px;
    animation-duration: 18s;
    animation-delay: 3s;
  }
  .bubbles-container i:nth-child(7) {
    left: 70%;
    width: 25px; height: 25px;
    animation-duration: 28s;
    animation-delay: 6s;
  }
  .bubbles-container i:nth-child(8) {
    left: 80%;
    width: 45px; height: 45px;
    animation-duration: 20s;
    animation-delay: 4s;
  }
  .bubbles-container i:nth-child(9) {
    left: 90%;
    width: 15px; height: 15px;
    animation-duration: 35s;
    animation-delay: 9s;
  }
  .bubbles-container i:nth-child(10) {
    left: 55%;
    width: 70px; height: 70px;
    animation-duration: 24s;
    animation-delay: 12s;
  }
  `]
})
export class GalleryPage implements OnInit {
  private postsSvc = inject(PostsService);

  posts = signal<Post[]>([]);
  loading = false;

  private q = signal<string>('');

  postsFiltered = computed(() => {
    const query = this.q().trim().toLowerCase();
    const list = this.posts().slice().sort((a,b) => b.createdAt - a.createdAt);

    if (!query) return list;
    return list.filter(p => {
      const txt = `${p.title ?? ''} ${p.description ?? ''}`.toLowerCase();
      return txt.includes(query);
    });
  });

  ngOnInit() {
    this.refresh();
  }

  refresh() {
    this.postsSvc.getAll().subscribe(list => this.posts.set(list));
  }

  onSearch(ev: Event) {
    const value = (ev.target as HTMLInputElement)?.value ?? '';
    this.q.set(value);
  }

 loadExamples() {
  this.loading = true;
  this.postsSvc.seedExamples().subscribe({
    next: () => this.refresh(),
    error: () => { this.loading = false; },
    complete: () => { this.loading = false; }
  });
}

}