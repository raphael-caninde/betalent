import { cx } from 'ui/lib/tailwind-utils.ts';

interface IdentityCardProps {
	className?: string;
	children: React.ReactNode;
}

export function IdentityCardRoot({ className, children }: IdentityCardProps) {
	return (
		<div
			className={cx(
				'flex h-32 w-full max-w-[170px] flex-col rounded-3xl p-4',
				className,
			)}
		>
			{children}
		</div>
	);
}

export function IdentityCardDescription({
	children,
	className,
}: IdentityCardProps) {
	return (
		<p
			className={cx(
				'mt-auto whitespace-pre-line text-left text-sm text-white',
				className,
			)}
		>
			{children}
		</p>
	);
}

export function IdentityCardImage({ children }: IdentityCardProps) {
	return <>{children}</>;
}

export function IdentityCardIconContainer({
	children,
	className,
}: IdentityCardProps) {
	return (
		<div className={cx('flex w-full justify-between', className)}>
			{children}
		</div>
	);
}

export function IdentityCardPrimaryIcon({
	children,
	className,
}: IdentityCardProps) {
	return <div className={className}>{children}</div>;
}

export function IdentityCardSecondaryIcon({
	children,
	className,
}: IdentityCardProps) {
	return <div className={className}>{children}</div>;
}
