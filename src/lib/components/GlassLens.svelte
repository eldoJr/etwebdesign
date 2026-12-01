<script lang="ts">
/**
 * Liquid glass lens and its refraction filter, driven by createLiquidLens.
 * Place it in a positioned container next to (not inside) the rail it
 * tracks. Each instance gets its own filter id.
 */
interface Props {
	class?: string;
	lens?: HTMLElement;
	refract?: HTMLElement;
	image?: SVGFEImageElement;
	red?: SVGFEDisplacementMapElement;
	green?: SVGFEDisplacementMapElement;
	blue?: SVGFEDisplacementMapElement;
}

let {
	class: className = "",
	lens = $bindable(),
	refract = $bindable(),
	image = $bindable(),
	red = $bindable(),
	green = $bindable(),
	blue = $bindable(),
}: Props = $props();

const uid = $props.id();
const filterId = `lens-${uid}`;
</script>

<span bind:this={lens} aria-hidden="true" class="lens {className}">
	<span bind:this={refract} class="lens-refract" style="--lens-filter: url(#{filterId})"></span>
</span>

<!-- Refraction filter (Chromium only, ignored elsewhere). -->
<svg aria-hidden="true" width="0" height="0" class="absolute -left-[9999px]">
	<filter id={filterId} x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
		<feImage bind:this={image} x="0" y="0" width="0" height="0" preserveAspectRatio="none" result="map" />
		<feDisplacementMap
			bind:this={red}
			in="SourceGraphic"
			in2="map"
			xChannelSelector="R"
			yChannelSelector="G"
			scale="0"
			result="shiftR"
		/>
		<feColorMatrix in="shiftR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
		<feDisplacementMap
			bind:this={green}
			in="SourceGraphic"
			in2="map"
			xChannelSelector="R"
			yChannelSelector="G"
			scale="0"
			result="shiftG"
		/>
		<feColorMatrix in="shiftG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
		<feDisplacementMap
			bind:this={blue}
			in="SourceGraphic"
			in2="map"
			xChannelSelector="R"
			yChannelSelector="G"
			scale="0"
			result="shiftB"
		/>
		<feColorMatrix in="shiftB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
		<feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg" />
		<feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" result="rgb" />
		<feColorMatrix in="rgb" type="saturate" values="1.4" />
	</filter>
</svg>

<style>
	.lens {
		position: absolute;
		top: 50%;
		left: 0;
		z-index: 2;
		opacity: 0;
		border-radius: 999px;
		pointer-events: none;
		will-change: transform;
		transition: opacity 0.3s;
		background: rgb(255 255 255 / 0.12);
		box-shadow:
			0 1px 2px rgb(18 18 18 / 0.08),
			0 6px 14px -6px rgb(18 18 18 / 0.22),
			0 14px 28px -14px rgb(255 61 0 / 0.28);
	}

	.lens-refract {
		position: absolute;
		inset: 0;
		border-radius: inherit;
		overflow: hidden;
		-webkit-backdrop-filter: saturate(1.5) brightness(1.04);
		backdrop-filter: saturate(1.5) brightness(1.04);
	}

	.lens-refract:global(.has-map) {
		backdrop-filter: var(--lens-filter);
	}

	/* Specular light: a bright top edge, a soft sheen and lit inner rims. */
	.lens::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background:
			linear-gradient(
				178deg,
				rgb(255 255 255 / 0.5) 0%,
				rgb(255 255 255 / 0.08) 38%,
				rgb(255 255 255 / 0) 60%,
				rgb(255 255 255 / 0.2) 94%
			),
			radial-gradient(110% 150% at 24% -20%, rgb(255 255 255 / 0.5), rgb(255 255 255 / 0) 48%);
		box-shadow:
			inset 0 0 0 1px rgb(255 255 255 / 0.5),
			inset 0 1.5px 2px rgb(255 255 255 / 0.9),
			inset 0 -1.5px 2.5px rgb(255 255 255 / 0.55),
			inset 2px 0 3px -1.5px rgb(255 255 255 / 0.6),
			inset -2px 0 3px -1.5px rgb(255 255 255 / 0.6);
	}

	/* Iridescent rim, masked to a thin ring. */
	.lens::after {
		content: '';
		position: absolute;
		inset: -0.5px;
		padding: 1.5px;
		border-radius: inherit;
		background: conic-gradient(
			from 220deg,
			rgb(255 255 255 / 0) 0deg,
			rgb(255 61 0 / 0.55) 40deg,
			rgb(255 200 90 / 0.45) 70deg,
			rgb(120 220 160 / 0.4) 100deg,
			rgb(90 130 255 / 0.45) 135deg,
			rgb(170 110 255 / 0.4) 165deg,
			rgb(255 255 255 / 0) 205deg,
			rgb(90 130 255 / 0.25) 285deg,
			rgb(255 120 190 / 0.25) 320deg,
			rgb(255 255 255 / 0) 360deg
		);
		mask:
			linear-gradient(#000 0 0) content-box exclude,
			linear-gradient(#000 0 0);
		filter: blur(0.6px) saturate(1.4);
		opacity: 0.55;
	}

	@media (prefers-reduced-motion: reduce) {
		.lens {
			transition: none;
		}
	}

	@media (forced-colors: active) {
		.lens {
			display: none;
		}
	}
</style>
