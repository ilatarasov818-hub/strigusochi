import type { Business } from '../../src/lib/types'
import { site } from '../../src/site.config'

/**
 * Defaults for online booking. The master changes hours, days off and services in the cabinet (/admin);
 * those changes are stored in the database and win over this file.
 */
export const defaultBusiness: Business = {
  name: site.brand,
  master: `${site.barber.name}, ${site.barber.role.toLowerCase()} · ${site.shop.name}`,
  tagline: 'Онлайн-запись',
  address: site.shop.address,
  phone: site.contacts.phone,
  accent: '#c9a45c',
  timezone: 'Europe/Moscow',
  currency: site.currency,
  slotStep: 30,
  horizonDays: 21,
  minLeadMinutes: 60,
  hours: {
    mon: { start: '10:00', end: '21:00' },
    tue: { start: '10:00', end: '21:00' },
    wed: { start: '10:00', end: '21:00' },
    thu: { start: '10:00', end: '21:00' },
    fri: { start: '10:00', end: '21:00' },
    sat: { start: '10:00', end: '21:00' },
    sun: { start: '10:00', end: '21:00' },
  },
  breaks: [],
  daysOff: [],
  services: site.services.map(({ id, name, description, duration, price }) => ({ id, name, description, duration, price })),
}
