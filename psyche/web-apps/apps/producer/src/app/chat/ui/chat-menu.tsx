import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from 'ui/dropdown-menu';
import { Chat } from 'ui/icons/chat.tsx';
import { Clock } from 'ui/icons/clock.tsx';
import { Close } from 'ui/icons/close.tsx';
// import { Fields } from "ui/icons/fields.tsx";
import { Hamburger } from 'ui/icons/hamburger.tsx';
// import { Settings } from "ui/icons/settings.tsx";
import { Home } from 'ui/icons/home.tsx';

export function ChatMenu() {
	const [isOpen, setIsOpen] = useState(false);
	const { t } = useTranslation();

	const primaryMenuItems = [
		{
			label: t('aiChat.menu.chat'),
			icon: (
				<Chat
					width={24}
					height={24}
					className="min-w-[24px] text-secondary-light"
				/>
			),
			route: '/ai-chat',
		},
		{
			label: t('aiChat.menu.history'),
			icon: (
				<Clock
					width={24}
					height={24}
					className="min-w-[24px] text-secondary-light"
				/>
			),
			route: '/ai-chat/history',
		},
		// {
		//   label: t("aiChat.menu.settings"),
		//   icon: <Settings width={24} height={24} className="min-w-[24px] text-purple-primary"/>,
		//   route: '/settings'
		// },
	];

	const secondaryMenuItems = [
		{
			label: t('aiChat.menu.home'),
			icon: (
				<Home
					width={24}
					height={24}
					className="min-w-[24px] text-secondary-light"
				/>
			),
			route: '/',
		},
		// {
		//   label: t("aiChat.menu.agriculturalVision"),
		//   icon: <Fields width={24} height={24} className="min-w-[24px] text-purple-primary"/>,
		//   route: '/agricultural-vision'
		// },
	];

	return (
		<DropdownMenu onOpenChange={setIsOpen}>
			<DropdownMenuTrigger asChild>
				{isOpen ? (
					<Close
						width={16}
						height={16}
						aria-expanded="true"
						className="cursor-pointer text-secondary-light"
					/>
				) : (
					<Hamburger
						width={16}
						height={16}
						aria-expanded="false"
						className="cursor-pointer text-secondary-light"
					/>
				)}
			</DropdownMenuTrigger>

			<DropdownMenuContent
				align="end"
				className="!bg-white/13 !backdrop-blur-[2px] flex flex-col gap-4 rounded-lg border-none px-2 py-4"
			>
				{primaryMenuItems.map(({ label, icon, route }) => (
					<a key={label} href={route}>
						<DropdownMenuItem className="ai-chat-menu-item">
							{icon}
							<p className="ai-chat-menu-item-label">{label}</p>
						</DropdownMenuItem>
					</a>
				))}

				<div className="flex h-0.5 w-full rounded-[10px] bg-secondary-light/5" />

				{secondaryMenuItems.map(({ label, icon, route }) => (
					<a key={label} href={route}>
						<DropdownMenuItem className="ai-chat-menu-item">
							{icon}
							<p className="ai-chat-menu-item-label">{label}</p>
						</DropdownMenuItem>
					</a>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
