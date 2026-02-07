'use client'

import { Input, Button } from '@clickmax/ui'
import React, { useState, useEffect, useRef } from 'react'
import { useTranslations } from 'next-intl'

import { Tags, Typography } from '@/components/atoms'

export default function IpAddressInput ({ placeholder, label, selectedTags = [], onChangeTag }) {
  const t = useTranslations('Components.IpAddressInput')

  const [ipAddress, setIpAddress] = useState('')
  const [currentTags, setCurrentTags] = useState(selectedTags)
  const [isValidIp, setIsValidIp] = useState(false)
  const [canValidate, setCanValidate] = useState(false)

  const firstRender = useRef(true)

  useEffect(() => {
    if (selectedTags.length && firstRender.current) {
      setCurrentTags(selectedTags)
      firstRender.current = false
    }
  }, [selectedTags])

  const handleTag = (value) => {
    const updatedTags = currentTags.filter(tag => tag.value !== value)
    setCurrentTags(updatedTags)
    onChangeTag(updatedTags)
  }

  const handleAdd = () => {
    if (!ipAddress || !!currentTags.find(tag => tag.value === ipAddress)) {
      return
    }

    const updatedTags = [...currentTags, { name: ipAddress, value: ipAddress }]

    setCurrentTags(updatedTags)
    onChangeTag(updatedTags)
    setIpAddress('')
  }

  return (
    <div className="w-full flex flex-col gap-4">
      <Typography.Body className="text-[#374151]">
        {label}
      </Typography.Body>

      <div className="flex gap-4 items-center">
        <Input.Field
          placeholder={placeholder}
          error={!isValidIp && canValidate && t('error')}
          value={ipAddress}
          onChange={(e) => {
            let ipAddress = e.target.value
            ipAddress = ipAddress.replace(/[^0-9.]/, '')

            if (ipAddress.length > 15) {
              ipAddress = ipAddress.substring(0, 15)
            }

            const _isValidIp = !!ipAddress.match(/^((25[0-5]|(2[0-4]|1\d|[1-9]|)\d)\.?\b){4}$/)

            setIpAddress(ipAddress)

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

        <Button disabled={!isValidIp || !ipAddress} variant="outlined" className="items-center" onClick={handleAdd} data-cy="ip-address-add">{t('btn')}</Button>
      </div>

      <Tags tags={currentTags} handleTag={handleTag} />
    </div>
  )
}
