import type { PhoneInputProps } from 'react-international-phone'
import { PhoneInput } from 'react-international-phone'

import './styles.css'

export function InternationalPhone(props: PhoneInputProps) {
  return <PhoneInput defaultCountry="br" {...props} />
}
