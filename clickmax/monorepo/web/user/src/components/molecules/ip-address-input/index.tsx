import { Button, Input } from '@clickmax/ui'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Tags from '@/components/atoms/tags'
import Typography from '@/components/atoms/typography'

interface Tag {
  name: string
  value: string
}

interface IpAddressInputProps {
  placeholder: string
  label: string
  selectedTags: Tag[]
  onChangeTag: (tags: Tag[]) => void
}

export default function IpAddressInput({
  placeholder,
  label,
  selectedTags = [],
  onChangeTag,
}: IpAddressInputProps) {
  const { t: translations } = useTranslation()
  const t = translations('Components.IpAddressInput', { returnObjects: true })

  const [ipAddress, setIpAddress] = useState('')
  const [currentTags, setCurrentTags] = useState(selectedTags)
  const [isValidIp, setIsValidIp] = useState(false)
  const [canValidate, setCanValidate] = useState(false)

  const firstRender = useRef(true)

  useEffect(() => {
    if (selectedTags?.length && firstRender.current) {
      setCurrentTags(selectedTags)
      firstRender.current = false
    }
  }, [selectedTags])

  const handleTag = (value: string) => {
    const updatedTags = currentTags.filter((tag) => tag.value !== value)
    setCurrentTags(updatedTags)
    onChangeTag(updatedTags)
  }

  const handleAdd = () => {
    if (!ipAddress || !!currentTags.find((tag) => tag.value === ipAddress)) {
      return
    }

    const updatedTags = [...currentTags, { name: ipAddress, value: ipAddress }]

    setCurrentTags(updatedTags)
    onChangeTag(updatedTags)
    setIpAddress('')
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <Typography.Body className="text-[#374151]">{label}</Typography.Body>

      <div className="flex items-center gap-4">
        <Input.Field
          placeholder={placeholder}
          error={!isValidIp && canValidate && !!t.error}
          value={ipAddress}
          onChange={(e) => {
            let inputValue = e.target.value
            inputValue = inputValue.replace(/[^0-9.]/, '')

            if (inputValue?.length > 15) {
              inputValue = inputValue.substring(0, 15)
            }

            const _isValidIp = !!inputValue.match(/^((25[0-5]|(2[0-4]|1\d|[1-9]|)\d)\.?\b){4}$/)

            setIpAddress(inputValue)

            if (!_isValidIp) {
              setIsValidIp(false)
              return
            }
            setIsValidIp(true)
          }}
          onBlur={() => {
            if (!ipAddress) {
              setCanValidate(false)
              return
            }
            setCanValidate(true)
          }}
        />

        <Button
          type="button"
          disabled={!isValidIp || !ipAddress}
          variant="outlined"
          className="items-center"
          onClick={handleAdd}
          data-cy="ip-address-add"
        >
          {t.btn}
        </Button>
      </div>

      <Tags tags={currentTags} handleTag={handleTag} />
    </div>
  )
}
