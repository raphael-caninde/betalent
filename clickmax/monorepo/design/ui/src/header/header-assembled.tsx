import type { JSX, ReactNode } from 'react'
import { Skeleton } from '../skeleton'
import { HeaderActions } from './header-actions'
import { HeaderBase } from './header-base'
import { HeaderButtonGroup } from './header-button-group'
import { HeaderContent } from './header-content'
import { HeaderDescription } from './header-description'
import { HeaderHeading } from './header-heading'
import { HeaderNavigation } from './header-navigation'
import { HeaderRoot } from './header-root'
import { HeaderSubtitle } from './header-subtitle'
import { HeaderTabs } from './header-tabs'
import { HeaderTitle } from './header-title'

export interface HeaderAssembledProps {
  navigation?: ReactNode
  title: string
  subtitle: string
  description: string
  actions: ReactNode
  buttonGroup?: ReactNode
  loading?: boolean
  tabs?: ReactNode
}

export function HeaderAssembled({
  navigation,
  title,
  subtitle,
  description,
  actions,
  buttonGroup,
  loading,
  tabs,
}: HeaderAssembledProps): JSX.Element {
  return loading ? (
    <Skeleton />
  ) : (
    <HeaderRoot>
      <HeaderBase>
        <HeaderHeading>
          {navigation && <HeaderNavigation>{navigation}</HeaderNavigation>}
          <HeaderTitle>{title}</HeaderTitle>
          {subtitle && <HeaderSubtitle>{subtitle}</HeaderSubtitle>}
        </HeaderHeading>
        {actions && <HeaderActions>{actions}</HeaderActions>}
      </HeaderBase>
      {tabs && <HeaderTabs>{tabs}</HeaderTabs>}
      <HeaderContent>
        {description && <HeaderDescription>{description}</HeaderDescription>}
        {buttonGroup && <HeaderButtonGroup>{buttonGroup}</HeaderButtonGroup>}
      </HeaderContent>
    </HeaderRoot>
  )
}
