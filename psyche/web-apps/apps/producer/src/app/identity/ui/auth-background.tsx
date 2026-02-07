export function AuthBackground() {
	return (
		<div className="-z-10 absolute inset-0 h-full w-full overflow-hidden ">
			<video
				autoPlay
				loop
				muted
				playsInline
				className="h-full w-full object-cover opacity-40"
			>
				<source src="/assets/unauth-background.mp4" type="video/mp4" />
			</video>
			<div className="absolute inset-0 bg-linear-0 from-black/40 to-black" />
		</div>
	);
}
