export interface Event {
  id?: number;
  title: string;
  description?: string;
  eventDateTime: string;
  location?: string;
}

export interface EventPage {
  content: Event[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
