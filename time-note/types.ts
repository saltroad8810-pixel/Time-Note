
export type ThemeColor = 'indigo' | 'blue' | 'rose' | 'emerald' | 'amber' | 'violet' | 'slate' | 'cyan' | 'fuchsia' | 'orange' | 'teal' | 'pink';
export type ViewMode = 'day' | 'week' | 'month' | 'year' | 'list';
export type ThemeMode = 'light' | 'dark' | 'auto';
export type CalendarType = 'personal' | 'family' | 'custom';
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Calendar {
  id: string;
  name: string;
  type: CalendarType;
  color: ThemeColor;
  icon?: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  data: string;
}

export interface EventMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  readBy?: string[];
}

export interface CalendarEvent {
  id: string;
  calendarIds: string[];
  title: string;
  description: string;
  location?: string;
  locationUri?: string;
  date: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  tagId: string;
  attachments: Attachment[];
  messages?: EventMessage[];
  isBirthday?: boolean;
  recurrence?: RecurrenceType;
}

export interface FamilyRole {
  role: 'host' | 'member' | 'none';
}

export interface FamilyMember {
  id: string;
  name: string;
  role: 'host' | 'member' | 'none';
  avatar?: string;
}

export interface FamilyState {
  id: string;
  name: string;
  role: 'host' | 'member' | 'none';
  shareCode: string;
  members: FamilyMember[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  relatedEventIds?: string[];
  isRead?: boolean;
}
