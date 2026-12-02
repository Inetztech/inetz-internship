import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://internshiptraininginchennai.com';

  const routes = [
    '',
    '/about',
    '/blog',
    '/contact',
    '/programs',
    '/privacy',
    '/terms',
    '/refund',
    '/internships/mern-stack-chennai',
    '/internships/python-chennai',
    '/internships/java-chennai',
    '/internships/ai-ml-chennai',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
