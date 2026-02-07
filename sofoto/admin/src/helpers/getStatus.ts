import { IconType } from 'react-icons'
import { MdCancel, MdCheckCircle, MdOutlineError } from 'react-icons/md'

type GetStatusReturn =
	| {
			icon: IconType
			color: string
	  }
	| undefined

export default function getStatus(value: string): GetStatusReturn {
	const status = {
		Approved: { icon: MdCheckCircle, color: 'green.500' },
		Disable: { icon: MdCancel, color: 'red.500' },
		Error: { icon: MdOutlineError, color: 'orange.500' },
	}

	return status[value as keyof typeof status] || undefined
}
