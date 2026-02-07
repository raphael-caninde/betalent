import { Schemas } from '@/helpers'
import * as yup from 'yup'

export default class EventSchema {
	static create = yup.object({
		title: Schemas.title,
		occurredAt: Schemas.occurredAt,
		eventBanner: Schemas.file,
		eventAddress: Schemas.address,
		eventStart: Schemas.eventTime,
		eventEnd: Schemas.eventTime,
		teamId: Schemas.teamId,
		type: Schemas.eventTypes,
		eventId: Schemas.eventId,
	})

	static update = yup.object({
		title: Schemas.title,
		occurredAt: Schemas.occurredAt,
		eventBanner: Schemas.file,
		eventAddress: Schemas.address,
		eventStart: Schemas.eventTime,
		eventEnd: Schemas.eventTime,
		type: Schemas.eventTypes,
		eventId: Schemas.eventId,
	})
}
