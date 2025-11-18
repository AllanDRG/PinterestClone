import { Component, Input } from '@angular/core';
import { Post } from '../../interfaces/post';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-post-card',
  standalone: true,
  imports: [NgIf],
  template: `
  <article class="card">
    <div class="image-wrapper">
      <img [src]="imgSrc" [alt]="post?.title" loading="lazy" />
      <div class="overlay"></div>
    </div>
    <div class="content">
      <h3>{{ post?.title }}</h3>
      <p *ngIf="post?.description">{{ post?.description }}</p>
    </div>
  </article>
  `,
  styles: [`
  .card {
    break-inside: avoid;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 4px 12px rgba(0,0,0,.08);
    overflow: hidden;
    display: block;
    margin: 0 0 16px 0;
    border: 1px solid rgba(0,0,0,.06);
    cursor: pointer;
  }
  
  .image-wrapper {
    position: relative; /* Clave para el overlay */
    overflow: hidden;
    border-radius: 16px 16px 0 0;
  }

  .card img { 
    width: 100%; 
    display:block; 
    
    transition: transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }
  
  .card:hover img {
    transform: scale(1.05); 
  }

  
  .overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.2); /* Sombra oscura semitransparente */
    opacity: 0; /* Oculto por defecto */
    transition: opacity 0.3s ease;
  }
  
  .card:hover .overlay {
    opacity: 1; /* Se muestra al pasar el mouse */
  }

  .content { padding: 10px 14px; }
  .content h3 { 
    margin: 4px 0 6px; 
    font-size: 16px;
    font-weight: 600; 
    color: #111;
  }
  .content p { 
    margin: 0; 
    color: #555; 
    font-size: 14px; 
    line-height: 1.4; 
  }
  `]
})
export class PostCardComponent {
  @Input() post!: Post;

  get imgSrc() {
    return this.post?.imageUrl || this.post?.imageData || '';
  }
}