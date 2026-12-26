export interface FeaturedProduct {
  slug: string;
  name: string;
  category: string;
}

export const FEATURED_PRODUCTS: FeaturedProduct[] = [
  { slug: 'nodejs', name: 'Node.js', category: 'Runtime' },
  { slug: 'angular', name: 'Angular', category: 'Framework' },
  { slug: 'react', name: 'React', category: 'Framework' },
  { slug: 'vue', name: 'Vue', category: 'Framework' },
  { slug: 'go', name: 'Go', category: 'Linguagem' },
  { slug: 'python', name: 'Python', category: 'Linguagem' },
  { slug: 'eclipse-temurin', name: 'Java (Eclipse Temurin)', category: 'Linguagem' },
  { slug: 'dotnet', name: '.NET', category: 'Plataforma' },
  { slug: 'postgresql', name: 'PostgreSQL', category: 'Banco de dados' },
  { slug: 'mysql', name: 'MySQL', category: 'Banco de dados' },
  { slug: 'mongodb', name: 'MongoDB', category: 'Banco de dados' },
  { slug: 'docker-engine', name: 'Docker Engine', category: 'Infraestrutura' },
  { slug: 'kubernetes', name: 'Kubernetes', category: 'Infraestrutura' },
  { slug: 'nginx', name: 'NGINX', category: 'Infraestrutura' },
  { slug: 'ubuntu', name: 'Ubuntu', category: 'Sistema operacional' },
  { slug: 'debian', name: 'Debian', category: 'Sistema operacional' },
];

export const DEFAULT_STACK = ['nodejs', 'angular', 'react', 'go', 'postgresql'];

export function productName(slug: string): string {
  const found = FEATURED_PRODUCTS.find((p) => p.slug === slug);
  if (found) return found.name;
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function productCategory(slug: string): string {
  return FEATURED_PRODUCTS.find((p) => p.slug === slug)?.category ?? 'Tecnologia';
}
