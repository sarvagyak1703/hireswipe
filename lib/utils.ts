/**
 * Converts a Google Drive share URL to a direct download URL.
 * Input:  https://drive.google.com/file/d/{FILE_ID}/view?usp=sharing
 * Output: https://drive.google.com/uc?export=download&id={FILE_ID}
 */
export function convertGoogleDriveUrl(url: string): string | null {
  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  const openMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  const fileId = fileMatch?.[1] ?? openMatch?.[1];
  if (!fileId) return null;
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
}

export function isGoogleDriveUrl(url: string): boolean {
  return url.includes('drive.google.com');
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Maps tech stack names to Devicon class names.
 * Returns null if no icon is known (caller should show text badge instead).
 */
export function toDeviconClass(tech: string): string | null {
  const map: Record<string, string> = {
    'react': 'devicon-react-original',
    'react.js': 'devicon-react-original',
    'next.js': 'devicon-nextjs-plain',
    'nextjs': 'devicon-nextjs-plain',
    'node': 'devicon-nodejs-plain',
    'node.js': 'devicon-nodejs-plain',
    'nodejs': 'devicon-nodejs-plain',
    'typescript': 'devicon-typescript-plain',
    'ts': 'devicon-typescript-plain',
    'javascript': 'devicon-javascript-plain',
    'js': 'devicon-javascript-plain',
    'python': 'devicon-python-plain',
    'java': 'devicon-java-plain',
    'go': 'devicon-go-plain',
    'golang': 'devicon-go-plain',
    'rust': 'devicon-rust-plain',
    'docker': 'devicon-docker-plain',
    'kubernetes': 'devicon-kubernetes-plain',
    'k8s': 'devicon-kubernetes-plain',
    'aws': 'devicon-amazonwebservices-plain',
    'gcp': 'devicon-googlecloud-plain',
    'google cloud': 'devicon-googlecloud-plain',
    'azure': 'devicon-azure-plain',
    'postgresql': 'devicon-postgresql-plain',
    'postgres': 'devicon-postgresql-plain',
    'mysql': 'devicon-mysql-plain',
    'mongodb': 'devicon-mongodb-plain',
    'mongo': 'devicon-mongodb-plain',
    'redis': 'devicon-redis-plain',
    'graphql': 'devicon-graphql-plain',
    'vue': 'devicon-vuejs-plain',
    'vue.js': 'devicon-vuejs-plain',
    'angular': 'devicon-angularjs-plain',
    'svelte': 'devicon-svelte-plain',
    'tailwind': 'devicon-tailwindcss-plain',
    'tailwindcss': 'devicon-tailwindcss-plain',
    'swift': 'devicon-swift-plain',
    'kotlin': 'devicon-kotlin-plain',
    'ruby': 'devicon-ruby-plain',
    'rails': 'devicon-rails-plain',
    'ruby on rails': 'devicon-rails-plain',
    'php': 'devicon-php-plain',
    'laravel': 'devicon-laravel-plain',
    'c#': 'devicon-csharp-plain',
    'c++': 'devicon-cplusplus-plain',
    'c': 'devicon-c-plain',
    'figma': 'devicon-figma-plain',
    'git': 'devicon-git-plain',
    'github': 'devicon-github-original',
    'linux': 'devicon-linux-plain',
    'nginx': 'devicon-nginx-plain',
    'terraform': 'devicon-terraform-plain',
    'flask': 'devicon-flask-original',
    'django': 'devicon-django-plain',
    'fastapi': 'devicon-fastapi-plain',
    'express': 'devicon-express-original',
    'spring': 'devicon-spring-plain',
    'flutter': 'devicon-flutter-plain',
    'dart': 'devicon-dart-plain',
    'r': 'devicon-r-plain',
    'scala': 'devicon-scala-plain',
    'elixir': 'devicon-elixir-plain',
    'firebase': 'devicon-firebase-plain',
    'supabase': 'devicon-supabase-plain',
    'vercel': 'devicon-vercel-plain',
  };

  const key = tech.toLowerCase().trim();
  return map[key] ?? null;
}
