export const site = {
  name: 'Berea Baptist Church',
  location: 'Surulere, Lagos',
  timezone: import.meta.env.TIMEZONE || 'Africa/Lagos',
  address: '1-3 Ishau Adewale Street, Off Modupe Johnson Crescent, Off Adeniran Ogunsanya Street, Surulere, Lagos, Nigeria',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=1-3+Ishau+Adewale+Street+Surulere+Lagos',
  email: 'TODO(owner): church shared email',
  phone: 'TODO(owner): church phone or WhatsApp',
  youtubeChannelId: import.meta.env.YOUTUBE_CHANNEL_ID || '',
  socials: { facebook: 'https://facebook.com/baptistberea', instagram: 'https://instagram.com/baptistberea', x: 'https://x.com/baptistberea_' }
} as const;
