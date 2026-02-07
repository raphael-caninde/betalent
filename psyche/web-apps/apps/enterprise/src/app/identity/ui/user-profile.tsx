import { ChevronsUpDown } from 'lucide-react';

import { Button } from 'ui/button/index.tsx';
import { cx, focusRing } from 'ui/lib/tailwind-utils.ts';

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	// DropdownMenuRadioGroup,
	// DropdownMenuRadioItem,
	DropdownMenuSeparator,
	// DropdownMenuSubMenu,
	// DropdownMenuSubMenuContent,
	// DropdownMenuSubMenuTrigger,
	DropdownMenuTrigger,
} from '@/core/ui/dropdown-menu';
import { Link } from '@tanstack/react-router';
// import { Monitor, Moon, Sun } from 'lucide-react';
// import { useTheme } from 'next-themes';
import type * as React from 'react';
import { useGetMeQuery } from '../model/queries/use-get-me-query';

export type DropdownUserProfileProps = {
	children: React.ReactNode;
	align?: 'center' | 'start' | 'end';
};

function DropdownUserProfile({
	children,
	align = 'start',
}: DropdownUserProfileProps) {
	// const { theme, setTheme } = useTheme();
	const { data } = useGetMeQuery();

	if (!data) {
		return null;
	}

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
				<DropdownMenuContent
					align={align}
					className="sm:!min-w-[calc(var(--radix-dropdown-menu-trigger-width))]"
				>
					<DropdownMenuLabel>{data.email}</DropdownMenuLabel>
					{/* <DropdownMenuGroup>
            <DropdownMenuSubMenu>
              <DropdownMenuSubMenuTrigger>Theme</DropdownMenuSubMenuTrigger>
              <DropdownMenuSubMenuContent>
                <DropdownMenuRadioGroup
                  value={theme}
                  onValueChange={value => {
                    setTheme(value);
                  }}
                >
                  <DropdownMenuRadioItem
                    aria-label='Switch to Light Mode'
                    value='light'
                    iconType='check'
                  >
                    <Sun
                      className='size-4 shrink-0'
                      aria-hidden='true'
                    />
                    Light
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem
                    aria-label='Switch to Dark Mode'
                    value='dark'
                    iconType='check'
                  >
                    <Moon
                      className='size-4 shrink-0'
                      aria-hidden='true'
                    />
                    Dark
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem
                    aria-label='Switch to System Mode'
                    value='system'
                    iconType='check'
                  >
                    <Monitor
                      className='size-4 shrink-0'
                      aria-hidden='true'
                    />
                    System
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubMenuContent>
            </DropdownMenuSubMenu>
          </DropdownMenuGroup> */}
					<DropdownMenuSeparator />
					<DropdownMenuGroup>
						<DropdownMenuItem>
							<Link to="/logout" className="w-full">
								Sign out
							</Link>
						</DropdownMenuItem>
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</>
	);
}

export function UserProfile() {
	const { data } = useGetMeQuery();

	if (!data) {
		return null;
	}

	return (
		<DropdownUserProfile>
			<Button
				aria-label="User settings"
				variant="ghost"
				className={cx(
					'group flex w-full items-center justify-between rounded-md bg-gray-800/50 px-1 py-2 font-medium text-gray-900 text-sm data-[state=open]:bg-gray-900',
					focusRing,
				)}
			>
				<span className="flex items-center gap-3">
					<span
						className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gray-800 bg-gray-900 text-gray-300 text-xs uppercase"
						aria-hidden="true"
					>
						{data.initials}
					</span>
					<span>
						{data.firstName} {data.lastName}
					</span>
				</span>
				<ChevronsUpDown
					className="size-4 shrink-0 text-gray-500 group-hover:text-gray-400"
					aria-hidden="true"
				/>
			</Button>
		</DropdownUserProfile>
	);
}
