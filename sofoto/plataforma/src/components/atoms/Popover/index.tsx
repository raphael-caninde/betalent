'use client'

import React, { Fragment, ReactNode } from 'react'
import * as S from './styles'
import { Popover, Transition } from '@headlessui/react'
import Icon from '../Icon'
import { signOut } from 'next-auth/react'

interface Link {
	label: string
	href: string
	nameIcon: string
}

interface StyledPopoverProps {
	children: ReactNode
	links: Link[]
}

export default function StyledPopover({ children, links }: StyledPopoverProps) {
	return (
		<S.Wrapper>
			<Popover>
				{({ open }) => (
					<>
						<S.ButtonPopover>{children}</S.ButtonPopover>
						<Transition
							as={Fragment}
							enter='transition ease-out duration-200'
							enterFrom='opacity-0 translate-y-1'
							enterTo='opacity-100 translate-y-0'
							leave='transition ease-in duration-150'
							leaveFrom='opacity-100 translate-y-0'
							leaveTo='opacity-0 translate-y-1'
						>
							<S.Panel>
								<div className='iconTriangle'>
									<Icon name='triangle' width={27} height={24} />
								</div>
								<S.Box>
									{links.map((link) => (
										<S.ContainerWraperItemLink key={link.href}>
											<S.WrapperItemLink href={link.href}>
												<Icon name={link.nameIcon} width='21' height='20' />
												<p>{link.label}</p>
											</S.WrapperItemLink>
											<S.Divider />
										</S.ContainerWraperItemLink>
									))}
									<S.WrapperItemButton onClick={() => signOut()}>
										<Icon name='menu-logout' width='21' height='20' />
										<p>Sair</p>
									</S.WrapperItemButton>
								</S.Box>
							</S.Panel>
						</Transition>
					</>
				)}
			</Popover>
		</S.Wrapper>
	)
}
