import { restClient } from '@/core/infra/rest-client';
import { restClientS3 } from '@/core/infra/s3-client';
import type {
  EventItem,
  EventResponse,
} from '../model/interfaces/event-interfaces';
import type { EventSchema } from '../model/schemas/eventSchemas';

export const eventGateway = {
  async listEvents({
    page,
    perPage,
    search,
  }: {
    page: number;
    perPage?: number;
    search?: string;
  }): Promise<EventResponse> {
    const response = await restClient.get<EventResponse>('/events', {
      params: { page, perPage, search },
    });

    return response.data;
  },

  async getEventByID(id: string): Promise<EventItem> {
    const response = await restClient.get<EventItem>(`/events/${id}`);

    return response.data;
  },

  async createEvent(data: EventSchema) {
    const file = data.image?.[0];

    if (!file) {
      throw new Error('Imagem não selecionada.');
    }

    const { data: s3Data } = await restClientS3.post('', {
      filename: file.name,
      mimetype: file.type,
    });

    await fetch(s3Data.url, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type,
      },
      body: file,
    });

    const payload = {
      ...data,
      image: s3Data.url,
    };

    const response = await restClient.post('/events', payload);

    return response.data;
  },

  async updateEvent(data: EventSchema) {
    let imageUrl = data.image;

    const file = Array.isArray(data.image) ? data.image[0] : null;

    if (file instanceof File) {
      const { data: s3Data } = await restClientS3.post('', {
        filename: file.name,
        mimetype: file.type,
      });

      await fetch(s3Data.url, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type,
        },
        body: file,
      });

      imageUrl = s3Data.url;
    }

    const payload = {
      ...data,
      image: imageUrl,
    };

    const response = await restClient.put(`/events/${data.id}`, payload);

    return response.data;
  },

  async deleteEvent(eventId: string) {
    const response = await restClient.delete(`/events/${eventId}`);

    return response;
  },
};
