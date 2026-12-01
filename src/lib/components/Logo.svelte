<a
	href="/"
	aria-label="etwebdesign home"
	class="logo bar-pill inline-flex min-h-11 items-center rounded-full px-[18px] text-lg tracking-[-0.5px] no-underline transition-[scale] duration-150 active:scale-[0.97]"
>
	<span class="font-extrabold">et</span><span class="rest">webdesign</span>
</a>

<style>
	/* Inter Tight is variable, so the weight change animates. */
	.rest {
		font-weight: 400;
		transition: font-weight 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.logo:hover .rest,
	.logo:focus-visible .rest {
		font-weight: 700;
	}

	@media (prefers-reduced-motion: reduce) {
		.rest {
			transition: none;
		}
	}
</style>
