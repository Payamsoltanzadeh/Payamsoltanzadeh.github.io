// Order and names of the page sections. Used by the top navigation and the mobile menu.
import { site } from '../content/site';

const collab = site.collab.show && Boolean(site.contact.emailUser && site.contact.emailDomain);

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'research', label: 'Research' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'publications', label: 'Publications' },
  ...(collab ? [{ id: 'collaborate', label: site.collab.title }] : []),
  { id: 'contact', label: 'Contact' },
];
