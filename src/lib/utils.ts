import { clsx, type ClassValue } from 'clsx';
import { PureComponent } from 'react';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string) {
  const options: Intl.DateTimeFormatOptions = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

export function getEmbedUrl(url: string, type: 'video' | 'instagram' | 'facebook' | 'post'): string {
  if (!url) return '';
  const cleanUrl = url.trim();

  if (type === 'video') {
    if (cleanUrl.includes('youtube.com/watch?v=')) {
      const videoId = cleanUrl.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (cleanUrl.includes('youtu.be/')) {
      const videoId = cleanUrl.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return cleanUrl;
  }

  if (type === 'instagram') {
    if (cleanUrl.includes('instagram.com/p/') || cleanUrl.includes('instagram.com/reel/')) {
      let id = '';
      if (cleanUrl.includes('/p/')) {
        id = cleanUrl.split('/p/')[1]?.split('/')[0] || '';
      } else if (cleanUrl.includes('/reel/')) {
        id = cleanUrl.split('/reel/')[1]?.split('/')[0] || '';
      }
      if (id) {
        return `https://www.instagram.com/p/${id}/embed/`;
      }
    }
    return cleanUrl.endsWith('/') ? `${cleanUrl}embed/` : `${cleanUrl}/embed/`;
  }

  if (type === 'facebook') {
    return `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(cleanUrl)}&show_text=true&width=500`;
  }

  return cleanUrl;
}
