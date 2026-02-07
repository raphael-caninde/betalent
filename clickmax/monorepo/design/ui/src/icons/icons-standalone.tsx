import type { JSX, SVGProps } from 'react'
import { cn } from '../cn'

const defaultStrokeColor = /* tw */ 'stroke-black-charcoal'
const whiteStrokeColor = /* tw */ 'stroke-white'
const whiteFillColor = /* tw */ 'fill-white'
const defaultFillColor = /* tw */ 'fill-black-charcoal'
const noneFillColor = /* tw */ 'fill-none'
const noneStrokeColor = /* tw */ 'stroke-none'

/**
 * Message Question Checkmark Icon
 *
 * ![Horn Trumped](https://i.imgur.com/RNcJ5ci.png)
 */
export function MessageQuestionCheckmark({
  width = 24,
  height = 24,
  fill = 'none',
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      role="img"
      className={cn(defaultStrokeColor, className)}
      {...props}
    >
      <title className="sr-only">Message Question Icon</title>
      <path
        d="M9.68457 9.68482C9.92159 8.66326 10.852 7.95496 11.8998 7.99844C13.0725 7.93349 14.0778 8.82709 14.1508 9.99928C14.1508 11.5038 11.9999 12.0001 11.9999 13.0005"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.1253 15.7523C12.1252 15.8213 12.0692 15.8772 12.0002 15.8772C11.9311 15.8772 11.8752 15.8212 11.8752 15.7522C11.8751 15.6832 11.931 15.6272 12 15.6271C12.0333 15.6271 12.0651 15.6402 12.0886 15.6637C12.1121 15.6872 12.1253 15.7191 12.1253 15.7523"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.62861 17.1605C1.94551 13.3308 2.63502 8.08546 6.21672 5.07926C9.79842 2.07305 15.0839 2.30347 18.3903 5.60997C21.6968 8.91646 21.9273 14.2019 18.9211 17.7836C15.9149 21.3653 10.6695 22.0548 6.8398 19.3717L3.99688 20.0034L4.62861 17.1605Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Horn Trumped Icon
 *
 * ![Horn Trumped](https://i.imgur.com/JAnMiRR.png)
 */
export function HornTrumped({
  width = 24,
  height = 24,
  fill = 'none',
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill={fill}
      className={cn(defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Horn Trumped Icon</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.0161 18.9032L4.78863 14.5284C4.01902 14.2766 3.49785 13.5594 3.49609 12.7497V10.2486C3.49871 9.43963 4.01972 8.72344 4.78863 8.4719L18.0161 4.09708C18.5898 3.90458 19.2209 3.99885 19.7132 4.35057C20.2055 4.70228 20.4993 5.26877 20.5032 5.87382V17.1265C20.4993 17.7315 20.2055 18.298 19.7132 18.6498C19.2209 19.0015 18.5898 19.0957 18.0161 18.9032Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.31018 15.6934C8.10733 16.0999 8.00054 16.5476 7.99805 17.0019C8.00862 18.5432 9.18504 19.826 10.7197 19.9695C12.2544 20.1131 13.6483 19.0708 13.9445 17.5581"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.31055 15.6934L13.9449 17.5581"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Eye Hidden Icon
 *
 * ![Eye Hidden](https://i.imgur.com/B5oeQP9.png)
 */
export function EyeHidden({
  width = 24,
  height = 24,
  className,
  fill = 'none',
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 25"
      fill={fill}
      className={cn(defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Eye Hidden Icon</title>
      <path
        d="M12.0001 19.7534C11.1581 19.7534 10.3151 19.5754 9.49609 19.2584"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.882 13.2207C18.99 16.7197 15.495 19.7527 12 19.7527"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.0791 9.67383C19.7701 10.4828 20.3841 11.3648 20.8821 12.2858C21.0391 12.5768 21.0391 12.9298 20.8821 13.2208"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 19.7529L19 5.75293"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.77309 14.98C8.54309 13.75 8.54309 11.755 9.77309 10.525C11.0031 9.29504 12.9981 9.29504 14.2281 10.525"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.0442 7.70893C15.4972 6.51193 13.7482 5.75293 12.0002 5.75293C8.50524 5.75293 5.01024 8.78593 3.11824 12.2859C2.96124 12.5769 2.96124 12.9299 3.11824 13.2209C4.06424 14.9699 5.41024 16.6019 6.95624 17.7979"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Eye Visible Icon
 *
 * ![Eye Visible](https://i.imgur.com/FByACZP.png)
 */
export function EyeVisible({
  width = 24,
  height = 24,
  className,
  fill = 'none',
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 25"
      fill={fill}
      className={cn(defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Eye Visible Icon</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.11824 13.2199C2.96124 12.9289 2.96124 12.5759 3.11824 12.2849C5.01024 8.78593 8.50524 5.75293 12.0002 5.75293C15.4952 5.75293 18.9902 8.78593 20.8822 12.2859C21.0392 12.5769 21.0392 12.9299 20.8822 13.2209C18.9902 16.7199 15.4952 19.7529 12.0002 19.7529C8.50524 19.7529 5.01024 16.7199 3.11824 13.2199Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.1213 10.6316C15.2929 11.8032 15.2929 13.7027 14.1213 14.8742C12.9497 16.0458 11.0502 16.0458 9.87868 14.8742C8.70711 13.7027 8.70711 11.8032 9.87868 10.6316C11.0502 9.46004 12.9497 9.46004 14.1213 10.6316"
        strokeWidth="1.4286"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Ascendent Arrow Icon
 *
 * ![Ascendent Arrow](https://i.imgur.com/GlGoF2Y.png)
 */
export function AscendentArrow({
  width = 10,
  height = 10,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      className={cn(defaultStrokeColor, defaultFillColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Ascendent Arrow Icon</title>
      <g clipPath="url(#clip0_3924_28788)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7.65569 2.23153C7.88121 2.23613 8.06775 2.42268 8.07236 2.6482L8.15485 6.69049C8.15946 6.91601 7.98037 7.0951 7.75485 7.09049C7.52934 7.08589 7.34279 6.89934 7.33819 6.67383L7.27581 3.61734L2.86748 8.02566C2.71127 8.18187 2.45273 8.1766 2.29001 8.01388C2.12729 7.85116 2.12202 7.59262 2.27823 7.43641L6.68655 3.02808L3.63006 2.9657C3.40455 2.9611 3.218 2.77455 3.2134 2.54904C3.20879 2.32352 3.38788 2.14443 3.6134 2.14904L7.65569 2.23153Z"
          strokeWidth="0.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_3924_28788">
          <rect width="10" height="10" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

/**
 * Descendent Arrow Icon
 *
 * ![Descendent Arrow](https://i.imgur.com/enEAuea.png)
 */
export function DescendentArrow({
  width = 10,
  height = 10,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      className={cn(defaultStrokeColor, defaultFillColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Descendent Arrow Icon</title>
      <g clipPath="url(#clip0_3974_2405)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7.65569 7.76847C7.88121 7.76387 8.06775 7.57732 8.07236 7.3518L8.15485 3.30951C8.15946 3.08399 7.98037 2.9049 7.75485 2.90951C7.52934 2.91411 7.34279 3.10066 7.33819 3.32617L7.27581 6.38266L2.86748 1.97434C2.71127 1.81813 2.45273 1.8234 2.29001 1.98612C2.12729 2.14884 2.12202 2.40738 2.27823 2.56359L6.68655 6.97192L3.63006 7.0343C3.40455 7.0389 3.218 7.22545 3.2134 7.45096C3.20879 7.67648 3.38788 7.85557 3.6134 7.85096L7.65569 7.76847Z"
          strokeWidth="0.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_3974_2405">
          <rect width="10" height="10" fill="white" transform="matrix(1 0 0 -1 0 10)" />
        </clipPath>
      </defs>
    </svg>
  )
}

/**
 * Neutral Arrow Icon
 *
 * ![Neutral Arrow](https://i.imgur.com/302fsJn.png)
 */
export function NeutralArrow({
  width = 10,
  height = 10,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      className={cn(defaultStrokeColor, defaultFillColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Neutral Arrow Icon</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.00101 5.10876C9.15722 4.94604 9.15722 4.68222 9.00101 4.5195L6.20101 1.60283C6.0448 1.44011 5.79153 1.44011 5.63532 1.60283C5.47911 1.76555 5.47911 2.02937 5.63532 2.19209L7.75248 4.39746L1.51816 4.39746C1.29725 4.39746 1.11816 4.58401 1.11816 4.81413C1.11816 5.04425 1.29725 5.23079 1.51816 5.23079L7.75248 5.23079L5.63532 7.43617C5.47911 7.59889 5.47911 7.8627 5.63532 8.02542C5.79153 8.18814 6.0448 8.18814 6.20101 8.02542L9.00101 5.10876Z"
        strokeWidth="0.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Close Icon
 *
 * ![Close Icon](https://i.imgur.com/BTWKw2A.png)
 */
export function Close({
  width = 14,
  height = 14,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 14 14"
      className={cn(defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Close Icon</title>
      <path d="M1 1L13 13" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 1L1 13" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Filter Select Icon
 *
 * ![Filter Select Icon](https://imgur.com/VnCMmUc.png)
 */
export function FilterSelect({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(defaultStrokeColor, defaultFillColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Filter Select Icon</title>
      <path d="M3 5H14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 12H21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 12H6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 19H21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 19H14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M17.4142 3.58579C18.1953 4.36684 18.1953 5.63317 17.4142 6.41422C16.6332 7.19527 15.3668 7.19527 14.5858 6.41422C13.8047 5.63317 13.8047 4.36684 14.5858 3.58579C15.3668 2.80474 16.6332 2.80474 17.4142 3.58579"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.41422 10.5858C10.1953 11.3668 10.1953 12.6332 9.41422 13.4142C8.63317 14.1953 7.36684 14.1953 6.58579 13.4142C5.80474 12.6332 5.80474 11.3668 6.58579 10.5858C7.36684 9.80474 8.63317 9.80474 9.41422 10.5858"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.4142 17.5858C18.1953 18.3668 18.1953 19.6332 17.4142 20.4142C16.6332 21.1953 15.3668 21.1953 14.5858 20.4142C13.8047 19.6332 13.8047 18.3668 14.5858 17.5858C15.3668 16.8047 16.6332 16.8047 17.4142 17.5858"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Arrow Down
 *
 * ![Arrow Down](https://i.imgur.com/RUzcDgK.png)
 */
export function ArrowDown({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(defaultStrokeColor, noneFillColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Arrow Down</title>
      <path d="M8 10L12 14L16 10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * UpArrow
 *
 * ![Up Arrow](https://i.imgur.com/NX7eskb.png)
 */
export function UpArrow({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(defaultStrokeColor, noneFillColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Up Arrow</title>
      <path d="M16 14L12 10L8 14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Check Circle
 *
 * ![Check Circle](https://i.imgur.com/h4MMnfY.png)
 */
export function CheckCircle({
  width = 12,
  height = 12,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 12 12"
      className={cn(defaultFillColor, noneStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Check Circle</title>
      <path d="M12 6C12 9.31372 9.31372 12 6 12C2.68628 12 0 9.31372 0 6C0 2.68628 2.68628 0 6 0C9.31372 0 12 2.68628 12 6ZM5.30599 9.17695L9.7576 4.72534C9.90876 4.57418 9.90876 4.32907 9.7576 4.17791L9.21017 3.63048C9.05901 3.4793 8.8139 3.4793 8.66272 3.63048L5.03226 7.26092L3.33728 5.56594C3.18612 5.41478 2.94102 5.41478 2.78983 5.56594L2.2424 6.11337C2.09124 6.26453 2.09124 6.50964 2.2424 6.6608L4.75853 9.17693C4.90972 9.32811 5.1548 9.32811 5.30599 9.17695Z" />
    </svg>
  )
}

/**
 * Padlock
 *
 * ![Padlock](https://i.imgur.com/Q40cQUE.png)
 */
export function Padlock({
  width = 12,
  height = 16,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 12 16"
      className={cn(className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Padlock</title>
      <mask id="path-1-inside-1_4725_51119" fill="white">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M2.57031 6.28516V3.71373C2.57031 1.8203 4.10546 0.285156 5.99888 0.285156C7.89231 0.285156 9.42745 1.8203 9.42745 3.71373V6.28516"
        />
      </mask>
      <path
        d="M1.07031 6.28516C1.07031 7.11358 1.74189 7.78516 2.57031 7.78516C3.39874 7.78516 4.07031 7.11358 4.07031 6.28516H1.07031ZM7.92745 6.28516C7.92745 7.11358 8.59903 7.78516 9.42745 7.78516C10.2559 7.78516 10.9275 7.11358 10.9275 6.28516H7.92745ZM4.07031 6.28516V3.71373H1.07031V6.28516H4.07031ZM4.07031 3.71373C4.07031 2.64873 4.93388 1.78516 5.99888 1.78516V-1.21484C3.27703 -1.21484 1.07031 0.991872 1.07031 3.71373H4.07031ZM5.99888 1.78516C7.06389 1.78516 7.92745 2.64873 7.92745 3.71373H10.9275C10.9275 0.991872 8.72074 -1.21484 5.99888 -1.21484V1.78516ZM7.92745 3.71373V6.28516H10.9275V3.71373H7.92745Z"
        fill="#7A8696"
        mask="url(#path-1-inside-1_4725_51119)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.2857 15.7137H1.71429C0.767143 15.7137 0 14.9466 0 13.9994V7.99944C0 7.0523 0.767143 6.28516 1.71429 6.28516H10.2857C11.2329 6.28516 12 7.0523 12 7.99944V13.9994C12 14.9466 11.2329 15.7137 10.2857 15.7137Z"
        fill="#7A8696"
      />
      <path
        d="M6.00279 9.71484V12.2863"
        stroke="#F0F2F8"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Close Circle
 *
 * ![Close Circle](https://i.imgur.com/oKbZytR.png)
 */
export function CloseCircle({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(defaultFillColor, whiteStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Close Circle</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 21C7.029 21 3 16.971 3 12C3 7.029 7.029 3 12 3C16.971 3 21 7.029 21 12C21 16.971 16.971 21 12 21Z"
      />
      <path d="M14.8319 9.17188L9.17188 14.8319" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14.8319 14.8319L9.17188 9.17188" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Alert
 *
 * ![Alert](https://i.imgur.com/5aSbIZk.png)
 */
export function Alert({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(defaultFillColor, whiteStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Alert</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.0288 4.13919L21.6878 17.5432C22.5778 19.1012 21.4528 21.0402 19.6588 21.0402H4.34076C2.54576 21.0402 1.42076 19.1012 2.31176 17.5432L9.97076 4.13919C10.8678 2.56819 13.1318 2.56819 14.0288 4.13919Z"
      />
      <path d="M12 13.1189V9.37891" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M11.999 16.125C11.861 16.125 11.749 16.237 11.75 16.375C11.75 16.513 11.862 16.625 12 16.625C12.138 16.625 12.25 16.513 12.25 16.375C12.25 16.237 12.138 16.125 11.999 16.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Plus Circle
 *
 * ![Plus Circle](https://i.imgur.com/ffg1J8D.png)
 */
export function PlusCircle({
  width = 25,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 25 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Plus Circle</title>
      <path d="M12.5 8V16" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.5 12H8.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.5 21V21C7.529 21 3.5 16.971 3.5 12V12C3.5 7.029 7.529 3 12.5 3V3C17.471 3 21.5 7.029 21.5 12V12C21.5 16.971 17.471 21 12.5 21Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Bell
 *
 * ![Bell](https://i.imgur.com/5VTJgoQ.png)
 */
export function Bell({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Bell</title>
      <path
        d="M13.5984 20H10.3984"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17 10.032V10V10C17 7.239 14.761 5 12 5V5C9.239 5 7 7.239 7 10V10V10.032V12.504C7 12.828 6.817 13.123 6.528 13.268L6.025 13.519C5.397 13.834 5 14.476 5 15.178V15.178C5 16.202 5.83 17.032 6.854 17.032H17.146C18.17 17.032 19 16.202 19 15.178V15.178C19 14.476 18.603 13.834 17.975 13.52L17.472 13.269C17.183 13.123 17 12.828 17 12.504V10.032Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Copy
 *
 * ![Copy](https://i.imgur.com/5VTJgoQ.png)
 */
export function Copy({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 26 26"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Copy</title>
      <rect
        x="7.99805"
        y="7.99792"
        width="14.0058"
        height="14.0058"
        rx="2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.998 18.002H5.99717C4.89214 18.002 3.99634 17.1062 3.99634 16.0012V5.99705C3.99634 4.89202 4.89214 3.99622 5.99717 3.99622H16.0013C17.1064 3.99622 18.0022 4.89202 18.0022 5.99705V7.99788"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Spinner
 *
 * ![Spinner](https://i.imgur.com/5VTJgoQ.png)
 */
export function Spinner({
  width = 10,
  height = 10,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 100 101"
      className={cn(whiteFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Spinner</title>
      <path
        d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
        fill="currentColor"
      />
      <path
        d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
        fill="currentFill"
      />
    </svg>
  )
}

/**
 * Calendar
 *
 * ![Calendar](https://i.imgur.com/4gHxqHt.png)
 */
export function Calendar({
  width = 16,
  height = 16,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      className={cn(defaultFillColor, whiteStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Calendar</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.6667 2.66406H3.33333C2.59667 2.66406 2 3.26073 2 3.9974V12.6641C2 13.4007 2.59667 13.9974 3.33333 13.9974H12.6667C13.4033 13.9974 14 13.4007 14 12.6641V3.9974C14 3.26073 13.4033 2.66406 12.6667 2.66406Z"
      />
      <path
        d="M4.67642 8.48698C4.58442 8.48698 4.50975 8.56165 4.51042 8.65365C4.51042 8.74565 4.58509 8.82031 4.67709 8.82031C4.76909 8.82031 4.84375 8.74565 4.84375 8.65365C4.84375 8.56165 4.76909 8.48698 4.67642 8.48698"
        stroke="white"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.6615 1.33594V4.0026"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.33333 1.33594V4.0026"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.00454 8.48698C7.91254 8.48698 7.83788 8.56165 7.83854 8.65365C7.83854 8.74565 7.91321 8.82031 8.00521 8.82031C8.09721 8.82031 8.17188 8.74565 8.17188 8.65365C8.17188 8.56165 8.09721 8.48698 8.00454 8.48698"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3483 8.48698C11.2563 8.48698 11.1816 8.56165 11.1823 8.65365C11.1823 8.74565 11.257 8.82031 11.349 8.82031C11.441 8.82031 11.5156 8.74565 11.5156 8.65365C11.5156 8.56165 11.441 8.48698 11.3483 8.48698"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.67642 11.151C4.58442 11.151 4.50975 11.2257 4.51042 11.3177C4.51042 11.4097 4.58509 11.4844 4.67709 11.4844C4.76909 11.4844 4.84375 11.4097 4.84375 11.3177C4.84375 11.2257 4.76909 11.151 4.67642 11.151"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.00454 11.151C7.91254 11.151 7.83788 11.2257 7.83854 11.3177C7.83854 11.4097 7.91321 11.4844 8.00521 11.4844C8.09721 11.4844 8.17188 11.4097 8.17188 11.3177C8.17188 11.2257 8.09721 11.151 8.00454 11.151"
        strokeWidth="0.9375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M2 5.9974H14" strokeWidth="0.9375" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Credit Card
 *
 * ![Credit Card](https://i.imgur.com/XkV12NK.png)
 */
export function CreditCard({
  width = 24,
  height = 18,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 18"
      className={cn(className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Credit Card</title>
      <rect y="0.5" width="22.3684" height="17" rx="2" fill="#B7C2D2" />
      <rect y="4.97266" width="22.3684" height="4.02632" fill="white" />
      <rect x="2.23438" y="12.1328" width="4.92105" height="2.68421" rx="1.2907" fill="white" />
    </svg>
  )
}

/**
 * VISA
 *
 * ![VISA](https://i.imgur.com/XETUvrP.png)
 */
export function Visa({
  width = 44,
  height = 15,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 44 15"
      className={cn(className)}
      role="img"
      {...props}
    >
      <title className="sr-only">VISA</title>
      <mask
        id="mask0_4725_50565"
        // style='mask-type:luminance'
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="44"
        height="15"
      >
        <path d="M43.2165 0.730469H0.933594V14.1821H43.2165V0.730469Z" fill="white" />
      </mask>
      <g mask="url(#mask0_4725_50565)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M15.8281 13.9874L17.9726 0.96875H21.3965L19.2544 13.988L15.8281 13.9874Z"
          fill="#B7C2D2"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M31.6729 1.28501C30.9959 1.02281 29.926 0.730469 28.6015 0.730469C25.2173 0.730469 22.8368 2.50331 22.8229 5.03846C22.7946 6.90983 24.5273 7.94664 25.8236 8.57151C27.1487 9.21065 27.5996 9.62614 27.5996 10.1917C27.5852 11.0648 26.5268 11.4661 25.543 11.4661C24.1757 11.4661 23.4406 11.2593 22.3286 10.7741L21.8777 10.5651L21.3984 13.4904C22.201 13.8502 23.6815 14.1681 25.2167 14.1821C28.8111 14.1821 31.1505 12.4358 31.179 9.7344C31.1932 8.25357 30.277 7.11564 28.3028 6.19033C27.1053 5.5943 26.3732 5.19241 26.3732 4.58179C26.3877 4.0292 26.9921 3.4604 28.345 3.4604C29.4599 3.43252 30.277 3.69473 30.8951 3.95919L31.2078 4.09661L31.6726 1.28566L31.6729 1.28501Z"
          fill="#B7C2D2"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M36.2242 9.37504C36.5072 8.6283 37.5916 5.73372 37.5916 5.73372C37.577 5.7616 37.8746 4.96981 38.0425 4.48754L38.2833 5.6083C38.2833 5.6083 38.9299 8.72586 39.0721 9.37504H36.2242ZM40.4538 0.96875H37.8049C36.9878 0.96875 36.3659 1.20308 36.0149 2.04834L30.9258 13.988H34.5198C34.5198 13.988 35.1122 12.3817 35.2406 12.0363H39.638C39.7343 12.4936 40.0461 13.988 40.0461 13.988H43.2184L40.4538 0.96875Z"
          fill="#B7C2D2"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12.9721 0.96875L9.61624 9.84726L9.25023 8.04524C8.63187 5.96806 6.68602 3.70938 4.51562 2.58863L7.58732 13.9737H11.2099L16.5946 0.96875H12.9721Z"
          fill="#B7C2D2"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M6.49956 0.969393H0.990182L0.933594 1.23159C5.23167 2.3141 8.07937 4.91763 9.24793 8.04653L8.05108 2.06195C7.85179 1.23095 7.24792 0.996623 6.49898 0.96875L6.49956 0.969393Z"
          fill="#D7DDE6"
        />
      </g>
    </svg>
  )
}

/**
 * Mastercard
 *
 * ![Mastercard](https://i.imgur.com/MvY4N7J.png)
 */
export function Mastercard({
  width = 25,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 25 20"
      className={cn(className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Mastercard</title>
      <path
        d="M24.1928 19.7333V19.7822H24.2384C24.2468 19.7825 24.2552 19.7802 24.2629 19.7761C24.2657 19.7738 24.2682 19.771 24.2697 19.7677C24.2713 19.7644 24.272 19.7608 24.272 19.7572C24.272 19.7537 24.2713 19.7501 24.2697 19.7468C24.2682 19.7437 24.2657 19.7409 24.2629 19.7389C24.2555 19.7346 24.2468 19.7323 24.2384 19.7328H24.1928V19.7333ZM24.2389 19.6986C24.2583 19.6973 24.2777 19.7029 24.2937 19.7144C24.3001 19.7198 24.3052 19.7264 24.3085 19.7338C24.3118 19.7414 24.3133 19.7496 24.3128 19.7578C24.3131 19.7649 24.3118 19.772 24.3093 19.7787C24.3067 19.785 24.3026 19.7912 24.2975 19.796C24.2853 19.8067 24.2698 19.8131 24.2537 19.8143L24.3149 19.8842H24.2677L24.2114 19.8149H24.193V19.8842H24.1538V19.6986H24.2394H24.2389ZM24.2267 19.9482C24.2473 19.9484 24.2677 19.9441 24.2866 19.936C24.3049 19.928 24.3215 19.9168 24.3355 19.9026C24.3498 19.8885 24.361 19.872 24.3689 19.8536C24.385 19.8149 24.385 19.771 24.3689 19.7323C24.361 19.7139 24.3495 19.6973 24.3355 19.6831C24.3215 19.669 24.3049 19.6578 24.2866 19.6499C24.2677 19.642 24.2471 19.6382 24.2267 19.6385C24.2055 19.6382 24.1849 19.642 24.1652 19.6499C24.1466 19.6576 24.1295 19.669 24.1153 19.6831C24.0936 19.7055 24.0791 19.7335 24.0732 19.7641C24.0673 19.7947 24.0707 19.8261 24.0826 19.8549C24.09 19.8732 24.1012 19.8898 24.1153 19.9038C24.1295 19.9181 24.1466 19.9293 24.1652 19.9372C24.1846 19.9454 24.2055 19.9495 24.2267 19.9495M24.2267 19.5938C24.2805 19.5938 24.332 19.6148 24.3704 19.6527C24.3888 19.6708 24.4036 19.6925 24.4138 19.7162C24.4242 19.7407 24.4296 19.7672 24.4296 19.7937C24.4296 19.8205 24.4242 19.847 24.4138 19.8715C24.4033 19.8952 24.3888 19.9168 24.3704 19.9349C24.3516 19.953 24.3297 19.9676 24.3059 19.978C24.2807 19.9887 24.2537 19.9941 24.2267 19.9938C24.1989 19.9941 24.1716 19.9887 24.1464 19.978C24.1222 19.9678 24.1 19.9533 24.0811 19.9349C24.063 19.9161 24.0485 19.8936 24.0385 19.8694C24.0281 19.8447 24.0227 19.8184 24.0227 19.7917C24.0227 19.7652 24.0281 19.7386 24.0385 19.7142C24.0487 19.6902 24.0633 19.6688 24.0819 19.6504C24.1005 19.6321 24.1224 19.6173 24.1469 19.6076C24.1724 19.5969 24.1996 19.5916 24.2272 19.5918M5.47991 18.8773C5.47991 18.5234 5.71138 18.2328 6.08968 18.2328C6.4509 18.2328 6.69486 18.5109 6.69486 18.8773C6.69486 19.2436 6.4509 19.5217 6.08968 19.5217C5.71138 19.5217 5.47991 19.2311 5.47991 18.8773ZM7.1068 18.8773V17.8706H6.66988V18.1158C6.5312 17.9346 6.32115 17.8209 6.03513 17.8209C5.47201 17.8209 5.02998 18.2634 5.02998 18.8778C5.02998 19.4921 5.47176 19.9347 6.03513 19.9347C6.32089 19.9347 6.5312 19.821 6.66988 19.6397V19.8842H7.1063V18.8773H7.1068ZM21.871 18.8773C21.871 18.5234 22.1024 18.2328 22.4807 18.2328C22.8425 18.2328 23.0859 18.5109 23.0859 18.8773C23.0859 19.2436 22.8425 19.5217 22.4807 19.5217C22.1024 19.5217 21.871 19.2311 21.871 18.8773ZM23.4984 18.8773V17.0625H23.0609V18.1158C22.9225 17.9346 22.7122 17.8209 22.4264 17.8209C21.8631 17.8209 21.4213 18.2634 21.4213 18.8778C21.4213 19.4921 21.8628 19.9347 22.4264 19.9347C22.7122 19.9347 22.9225 19.821 23.0609 19.6397V19.8842H23.4984V18.8773ZM12.53 18.2122C12.8116 18.2122 12.9924 18.3891 13.0385 18.7004H11.9959C12.0426 18.4097 12.2184 18.2122 12.53 18.2122ZM12.5389 17.8199C11.95 17.8199 11.5381 18.2489 11.5381 18.8768C11.5381 19.5166 11.9666 19.9337 12.5682 19.9337C12.8708 19.9337 13.1479 19.8579 13.3918 19.6515L13.1777 19.3272C13.0092 19.4621 12.7948 19.5378 12.5932 19.5378C12.3115 19.5378 12.055 19.4072 11.9921 19.0448H13.4841C13.4885 18.9905 13.4928 18.9354 13.4928 18.8765C13.4885 18.2491 13.101 17.8196 12.5386 17.8196M17.8142 18.8765C17.8142 18.5229 18.0456 18.2323 18.4237 18.2323C18.7852 18.2323 19.0291 18.5104 19.0291 18.8765C19.0291 19.2428 18.7852 19.5209 18.4237 19.5209C18.0456 19.5209 17.8139 19.2303 17.8139 18.8765M19.4408 18.8765V17.8706H19.0041V18.1158C18.8652 17.9346 18.6554 17.8209 18.3694 17.8209C17.8063 17.8209 17.3642 18.2634 17.3642 18.8778C17.3642 19.4921 17.806 19.9347 18.3694 19.9347C18.6554 19.9347 18.8652 19.821 19.0041 19.6397V19.8842H19.4411V18.8773L19.4408 18.8765ZM15.3466 18.8765C15.3466 19.487 15.771 19.9334 16.4185 19.9334C16.7211 19.9334 16.9227 19.8661 17.1409 19.6935L16.9311 19.3397C16.767 19.4577 16.5946 19.5209 16.4045 19.5209C16.0557 19.5166 15.7993 19.264 15.7993 18.8765C15.7993 18.489 16.0557 18.2367 16.4045 18.2323C16.5941 18.2323 16.7665 18.2953 16.9311 18.4136L17.1409 18.0597C16.9225 17.8872 16.7208 17.8196 16.4185 17.8196C15.771 17.8196 15.3466 18.266 15.3466 18.8765ZM20.9795 17.8196C20.7274 17.8196 20.5632 17.9379 20.4498 18.1145V17.8706H20.0167V19.8829H20.4541V18.7549C20.4541 18.422 20.5971 18.2369 20.8826 18.2369C20.9762 18.2356 21.0692 18.2527 21.1559 18.2876L21.2908 17.8749C21.1939 17.8369 21.068 17.8201 20.9793 17.8201M9.26725 18.0307C9.05694 17.8918 8.76735 17.8201 8.44768 17.8201C7.93861 17.8201 7.61078 18.0646 7.61078 18.4643C7.61078 18.7924 7.855 18.9948 8.30416 19.058L8.51065 19.0876C8.75027 19.1212 8.86346 19.1844 8.86346 19.2981C8.86346 19.4536 8.70413 19.5424 8.40536 19.5424C8.10277 19.5424 7.88431 19.4455 7.73697 19.3318L7.53175 19.6731C7.77138 19.85 8.07397 19.9342 8.4018 19.9342C8.98199 19.9342 9.31823 19.6606 9.31823 19.2775C9.31823 18.9237 9.05363 18.7386 8.61619 18.6754L8.41046 18.6455C8.22131 18.6211 8.06964 18.5828 8.06964 18.448C8.06964 18.3009 8.21265 18.2124 8.45227 18.2124C8.70872 18.2124 8.95701 18.3093 9.07861 18.3848L9.26776 18.0312L9.26725 18.0307ZM14.9053 17.8204C14.6532 17.8204 14.489 17.9387 14.3758 18.1153V17.8706H13.943V19.8829H14.3799V18.7549C14.3799 18.422 14.5227 18.2369 14.8084 18.2369C14.902 18.2356 14.9948 18.2527 15.0817 18.2876L15.2163 17.8749C15.1197 17.8369 14.9935 17.8201 14.905 17.8201M11.1763 17.8706H10.4621V17.2601H10.0203V17.8706H9.61266V18.2706H10.0203V19.1885C10.0203 19.6555 10.2013 19.9337 10.718 19.9337C10.9077 19.9337 11.1261 19.8748 11.2648 19.7782L11.1386 19.4034C11.0081 19.4789 10.8653 19.5171 10.7516 19.5171C10.5332 19.5171 10.4621 19.3823 10.4621 19.1804V18.2711H11.1763V17.8706ZM4.64378 19.8834V18.6206C4.64378 18.1449 4.34093 17.825 3.85327 17.8206C3.59657 17.8163 3.33196 17.8963 3.14689 18.1785C3.00821 17.9555 2.78975 17.8206 2.48282 17.8206C2.26818 17.8206 2.05838 17.8838 1.89422 18.1194V17.8706H1.45703V19.8829H1.89779V18.7671C1.89779 18.4179 2.09101 18.2323 2.38978 18.2323C2.68013 18.2323 2.82671 18.4217 2.82671 18.7628V19.8827H3.26848V18.7669C3.26848 18.4177 3.47013 18.2321 3.76023 18.2321C4.05848 18.2321 4.20098 18.4215 4.20098 18.7626V19.8827L4.64378 19.8834Z"
        fill="#B7C2D2"
      />
      <path
        d="M24.4464 13.1929V12.8984H24.3699L24.2815 13.1006L24.1933 12.8984H24.1165V13.1929H24.1708V12.9711L24.2537 13.1625H24.31L24.3929 12.9706V13.1929H24.4467H24.4464ZM23.961 13.1929V12.9489H24.0589V12.8992H23.8086V12.9489H23.9065V13.1929H23.9605H23.961Z"
        fill="#B7C2D2"
      />
      <path d="M15.7468 14.4536H9.125V2.53516H15.7468V14.4536Z" fill="#B7C2D2" />
      <path
        d="M9.54516 8.49409C9.54516 6.07644 10.6755 3.92263 12.4354 2.53485C11.1032 1.48254 9.45543 0.911522 7.75868 0.914071C3.57928 0.914071 0.191406 4.30781 0.191406 8.49409C0.191406 12.6804 3.57928 16.0741 7.75868 16.0741C9.45543 16.0764 11.1032 15.5054 12.4354 14.4533C10.6757 13.0656 9.54516 10.9117 9.54516 8.49409Z"
        fill="#E8EBF1"
      />
      <path
        d="M24.6784 8.49409C24.6784 12.6804 21.2905 16.0741 17.1111 16.0741C15.4144 16.0764 13.7663 15.5054 12.4336 14.4533C14.1943 13.0653 15.3246 10.9117 15.3246 8.49409C15.3246 6.07618 14.1943 3.92263 12.4336 2.53485C13.7663 1.48254 15.4144 0.911522 17.1111 0.914071C21.2905 0.914071 24.6784 4.30781 24.6784 8.49409Z"
        fill="#D7DDE6"
      />
    </svg>
  )
}

/**
 * Hipercard
 *
 * ![Hipercard](https://i.imgur.com/yUYOrV4.png)
 */
export function Hipercard({
  width = 38,
  height = 17,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 38 17"
      className={cn(className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Hipercard</title>
      <path
        d="M15.6068 16.4851L0.210938 16.4905V16.4535C0.210938 16.4331 0.235409 16.3008 0.265489 16.1593C0.29557 16.0181 0.342221 15.7933 0.369243 15.6597C0.396264 15.5264 0.442405 15.2995 0.471721 15.156C0.501291 15.0122 0.550234 14.7728 0.58057 14.6239C0.610905 14.4751 0.65832 14.24 0.686107 14.1016C0.713893 13.9629 0.760288 13.736 0.789094 13.5976C0.8179 13.4589 0.867099 13.2196 0.898454 13.0656C0.929809 12.9116 0.97748 12.6766 1.00425 12.5433C1.03101 12.4097 1.07384 12.204 1.09908 12.086C1.12431 11.9679 1.15669 11.8083 1.17071 11.7314C1.18473 11.6544 1.23061 11.4278 1.27216 11.2274C1.31397 11.0273 1.36011 10.8007 1.37464 10.7237C1.38917 10.6467 1.43557 10.4198 1.47738 10.2197C1.51944 10.0196 1.56558 9.79296 1.57985 9.71597C1.59438 9.63898 1.64078 9.41211 1.68309 9.212C1.72541 9.01189 1.77104 8.78934 1.78455 8.71745C1.79781 8.64557 1.83503 8.46076 1.86664 8.30679C1.89825 8.15282 1.95815 7.86322 1.99971 7.66311C2.04151 7.463 2.11264 7.11426 2.15801 6.88866C2.20339 6.6628 2.25743 6.39413 2.27833 6.2914C2.29924 6.18866 2.33696 6.0041 2.36246 5.88072C2.38769 5.75759 2.43358 5.53504 2.46442 5.38617C2.49527 5.23755 2.54523 4.99385 2.57582 4.84498C2.60641 4.69636 2.65332 4.46541 2.68009 4.33183C2.70711 4.19851 2.75299 3.97596 2.78231 3.83729C2.81163 3.69886 2.86184 3.45516 2.89396 3.2961C2.92634 3.13703 2.98038 2.89357 3.01403 2.75489C3.04768 2.61621 3.0956 2.44848 3.12008 2.38169C3.1448 2.3149 3.21261 2.17037 3.27099 2.06024L3.37703 1.86014L3.47339 1.73369C3.52642 1.6641 3.62125 1.55422 3.68396 1.48947C3.74667 1.42447 3.85246 1.3271 3.91899 1.2728C3.98553 1.21825 4.08214 1.14483 4.13338 1.10965C4.18462 1.07421 4.28506 1.01252 4.35695 0.972245C4.42858 0.931967 4.52927 0.879203 4.58051 0.855241C4.63175 0.831023 4.73652 0.78692 4.8135 0.757094C4.89023 0.727269 5.03707 0.67756 5.13955 0.646205C5.24202 0.615105 5.43423 0.568191 5.56705 0.54168C5.6996 0.515423 5.90915 0.480501 6.03278 0.463931L6.25737 0.433607L21.6626 0.427741L37.0677 0.421875V0.458843C37.0677 0.479492 37.0429 0.611793 37.0129 0.753018C36.9825 0.894243 36.9321 1.13591 36.9007 1.28988C36.8691 1.44385 36.8232 1.66638 36.7985 1.78441C36.774 1.90244 36.7271 2.12933 36.6947 2.2884C36.6623 2.44747 36.6124 2.69091 36.5838 2.82959C36.5553 2.96801 36.5091 3.19489 36.4811 3.33331C36.4531 3.47199 36.4067 3.69886 36.3779 3.83729C36.3488 3.97596 36.3042 4.19417 36.2782 4.32265C36.2524 4.45087 36.2055 4.68183 36.1742 4.8358C36.1428 4.98977 36.0926 5.23322 36.0623 5.37699C36.0322 5.52051 35.986 5.74306 35.96 5.87154C35.934 5.99976 35.8871 6.23072 35.856 6.38469C35.8247 6.53866 35.7745 6.7821 35.7444 6.92588C35.714 7.06965 35.6692 7.28787 35.6442 7.41099C35.6195 7.53437 35.5728 7.76534 35.5405 7.92441C35.5083 8.08348 35.4614 8.31442 35.4362 8.43755C35.4109 8.56067 35.3658 8.77914 35.336 8.92266C35.3062 9.06644 35.2552 9.31423 35.2228 9.4733C35.1902 9.63237 35.1438 9.85899 35.1196 9.97727C35.0951 10.0953 35.0495 10.3178 35.0181 10.4718C34.9868 10.6258 34.9371 10.8692 34.9075 11.013C34.8777 11.1565 34.8313 11.3834 34.8042 11.5167C34.777 11.6503 34.7298 11.8813 34.6992 12.0299C34.6689 12.1788 34.6189 12.4225 34.5886 12.5711C34.5582 12.7199 34.5126 12.9425 34.4871 13.0656C34.4619 13.189 34.4157 13.4156 34.3844 13.5696C34.3533 13.7236 34.3026 13.9662 34.2717 14.1087L34.2156 14.368L34.1486 14.5472C34.1119 14.6459 34.0566 14.7771 34.0257 14.8386C33.9951 14.9003 33.9324 15.0089 33.8865 15.08C33.8406 15.1514 33.7767 15.2426 33.7445 15.2829C33.7122 15.3232 33.615 15.4272 33.5286 15.5141L33.3716 15.6722L33.2204 15.7797C33.1371 15.8389 33.0476 15.8993 33.0213 15.9136C32.9948 15.9278 32.8946 15.9791 32.7985 16.0273C32.7024 16.0757 32.5666 16.1369 32.4967 16.1639C32.4269 16.1907 32.2884 16.236 32.1893 16.2651C32.0901 16.2942 31.9836 16.3225 31.953 16.3286C31.9221 16.3344 31.8153 16.3564 31.7156 16.3775C31.616 16.3987 31.4148 16.4303 31.2685 16.4479L31.0026 16.4795L15.6068 16.4851ZM10.1291 12.4966H10.5298L10.5413 12.4671C10.5474 12.4507 10.5525 12.4125 10.5525 12.3822C10.5525 12.3518 10.5658 12.2412 10.5818 12.1364C10.5979 12.0317 10.6359 11.7908 10.6659 11.6009C10.696 11.4109 10.7414 11.1254 10.7664 10.9664C10.7914 10.807 10.822 10.6036 10.8342 10.5136C10.8464 10.4239 10.8615 10.3505 10.8676 10.3505C10.8737 10.3505 10.8994 10.39 10.9252 10.4387L10.9718 10.5269L11.0751 10.6311L11.1783 10.7351L11.3055 10.7861L11.4327 10.8371L11.5842 10.857L11.7356 10.8766L11.928 10.8646L12.1205 10.8529L12.3288 10.7989L12.537 10.7448L12.6487 10.6938C12.7101 10.6658 12.8192 10.6044 12.8909 10.5577L13.0214 10.4726L13.143 10.3507C13.2098 10.2839 13.3044 10.1766 13.3525 10.1121C13.401 10.0479 13.4407 9.99077 13.4407 9.98491C13.4407 9.9793 13.4644 9.93954 13.4935 9.89645C13.5226 9.85363 13.582 9.73459 13.6258 9.63186C13.6694 9.52938 13.7375 9.34455 13.7772 9.22143L13.8494 8.99736L13.8868 8.80337C13.9072 8.69681 13.9338 8.5204 13.9455 8.41155L13.9669 8.21348L13.9544 8.04574L13.9422 7.87775L13.9034 7.70976L13.8644 7.54177L13.8014 7.4161L13.7385 7.29016L13.6169 7.16118L13.4953 7.03219L13.3515 6.95774L13.2077 6.88306L13.0494 6.84508L12.8909 6.80708L12.7326 6.79562L12.5743 6.78389L12.3979 6.80428L12.2212 6.82443L12.0774 6.86139L11.9334 6.8981L11.8082 6.95622C11.7394 6.98808 11.6392 7.04212 11.5857 7.07654C11.5322 7.11095 11.4768 7.15046 11.4631 7.16423C11.4491 7.17825 11.4157 7.204 11.3886 7.22159L11.3397 7.25371L11.3738 7.08979C11.3927 6.99955 11.4085 6.91543 11.4088 6.90268L11.4095 6.87923H11.0679H10.7264L10.6664 7.25702C10.6336 7.46503 10.5816 7.78624 10.551 7.97106C10.5201 8.15562 10.474 8.43297 10.4482 8.58694C10.4225 8.74092 10.3764 9.01367 10.3458 9.19339C10.3154 9.37285 10.2649 9.65862 10.2339 9.82789C10.2028 9.99715 10.1574 10.2449 10.1327 10.3785C10.1082 10.5118 10.0618 10.7637 10.0299 10.9383C9.99805 11.1127 9.94656 11.3898 9.91571 11.5542C9.88487 11.7184 9.8349 11.9786 9.80431 12.1326C9.77398 12.2866 9.74441 12.4314 9.7388 12.4546L9.7286 12.4966H10.1291ZM11.8541 10.3387L11.6984 10.3482L11.5967 10.3303L11.4949 10.3122L11.3917 10.2651L11.2885 10.2179L11.2163 10.1488L11.1442 10.0797L11.1026 9.98645C11.0797 9.93521 11.0501 9.84802 11.0371 9.79271L11.0134 9.69227L11.0228 9.53141L11.0325 9.37056L11.0804 9.11871C11.107 8.98003 11.1544 8.71975 11.1857 8.54028C11.2173 8.36056 11.265 8.09724 11.292 7.95525L11.3407 7.69701L11.4475 7.60805C11.5062 7.5591 11.5995 7.49333 11.6543 7.46223L11.7544 7.40539L11.8847 7.36486L12.0152 7.32458L12.183 7.31464L12.3507 7.30469L12.4871 7.33401L12.6237 7.36307L12.7201 7.40743L12.8164 7.45204L12.8972 7.53335L12.9781 7.61468L13.0216 7.70084C13.0456 7.74826 13.0793 7.84104 13.0966 7.90706L13.1277 8.02688L13.1183 8.38147L13.1086 8.73606L13.0607 8.94561C13.0344 9.06109 12.9842 9.23723 12.9495 9.33767L12.8858 9.51994L12.808 9.66753C12.7655 9.7486 12.6994 9.85847 12.6617 9.91124C12.6237 9.96426 12.5636 10.0326 12.5276 10.0634C12.4917 10.0943 12.4318 10.1427 12.394 10.1707L12.3257 10.2217L12.1677 10.2755L12.0096 10.3296L11.8541 10.3387ZM15.7233 10.8519L15.9282 10.8542L16.1332 10.8356C16.2459 10.8251 16.4304 10.8037 16.5431 10.7879C16.6558 10.7718 16.8505 10.7364 16.976 10.7086L17.2036 10.6587L17.2151 10.5745C17.2212 10.5282 17.2469 10.3905 17.2719 10.2684L17.3173 10.0466L17.3073 10.0364L17.2974 10.0265L17.2276 10.0601C17.1893 10.0787 17.07 10.1228 16.9624 10.1583L16.7672 10.2228L16.562 10.2628L16.3568 10.3025L16.0307 10.3031L15.7047 10.3038L15.5928 10.2679C15.5313 10.2483 15.4408 10.2123 15.3919 10.1881L15.3027 10.1437L15.229 10.0772L15.1553 10.0107L15.098 9.90996L15.0406 9.80953L15.0047 9.68334L14.9685 9.55741L14.9682 9.32391L14.968 9.09065L15.0001 8.88264L15.0319 8.67437L15.3124 8.66138L15.5928 8.64812L16.6293 8.65475L17.6658 8.66138L17.6971 8.52857C17.7142 8.45541 17.7407 8.30422 17.7555 8.19257L17.7828 7.98966L17.7833 7.81887L17.7838 7.64807L17.7545 7.52061L17.7249 7.39315L17.6762 7.30877C17.6492 7.26237 17.602 7.19508 17.5709 7.15939C17.5401 7.1237 17.4848 7.07322 17.4481 7.04722C17.4116 7.02122 17.3397 6.97789 17.2885 6.95062L17.1952 6.90091L17.0325 6.86165L16.8697 6.82238L16.669 6.80301L16.4687 6.78389L16.2823 6.79613L16.096 6.80811L15.8724 6.85119L15.6486 6.89428L15.5089 6.9501C15.4322 6.98095 15.3146 7.03703 15.2481 7.07501C15.1816 7.11274 15.0893 7.17443 15.0432 7.21165C14.997 7.24912 14.9172 7.32203 14.8657 7.37353C14.8142 7.42502 14.738 7.51755 14.6965 7.57898C14.6549 7.64067 14.5912 7.74979 14.5547 7.82167C14.5185 7.89356 14.4711 7.99425 14.4497 8.04549C14.428 8.09698 14.389 8.20201 14.3625 8.279C14.3363 8.35599 14.295 8.50282 14.2708 8.60555C14.2465 8.70803 14.2134 8.87703 14.1971 8.98104L14.1673 9.16968L14.1675 9.44755L14.168 9.72515L14.1963 9.84649C14.2119 9.91328 14.2417 10.014 14.2623 10.0706C14.2832 10.1269 14.3217 10.2108 14.348 10.2572C14.3743 10.3033 14.4303 10.3777 14.4724 10.4223C14.5147 10.467 14.5912 10.5348 14.6424 10.573C14.6937 10.6112 14.7849 10.665 14.8453 10.6926L14.9547 10.7425L15.1074 10.7795C15.1915 10.7996 15.3182 10.8239 15.3893 10.833C15.4602 10.8422 15.6106 10.8506 15.7233 10.8519ZM16.0743 8.22291C15.5584 8.22291 15.1362 8.21909 15.1362 8.21476C15.1362 8.21017 15.1584 8.14517 15.1851 8.06996C15.2122 7.99502 15.2593 7.88336 15.2902 7.82192L15.3463 7.71027L15.4696 7.5874L15.5928 7.46453L15.7139 7.40667C15.7806 7.3748 15.8686 7.33987 15.9096 7.32942C15.9507 7.31871 16.0679 7.30494 16.1704 7.29831L16.3568 7.28633L16.4998 7.30469L16.643 7.3233L16.747 7.37098L16.851 7.41865L16.9079 7.48007C16.9392 7.51398 16.9767 7.56394 16.991 7.59096L17.017 7.64016L17.0343 7.74953L17.0514 7.85889L17.0318 8.0409L17.0122 8.22291H16.0743ZM21.6489 10.8519L21.8538 10.8542L22.0866 10.8267C22.2148 10.8114 22.3851 10.7861 22.4654 10.7706C22.5457 10.755 22.6757 10.7242 22.7542 10.702C22.8327 10.6796 22.9038 10.6556 22.9123 10.6485C22.9204 10.6413 22.9426 10.5567 22.9615 10.4603C22.9803 10.364 23.004 10.2347 23.0142 10.173C23.0244 10.1116 23.0298 10.0578 23.026 10.0537C23.0221 10.0497 23.0084 10.055 22.9954 10.0655C22.9824 10.0757 22.8908 10.1142 22.7922 10.1509L22.6127 10.2177L22.3573 10.2674L22.1019 10.3168L21.8844 10.3094L21.6672 10.302L21.5439 10.2592L21.4205 10.2164L21.3251 10.1328L21.2298 10.0492L21.1666 9.93394L21.1034 9.81846L21.0733 9.66422L21.0432 9.50975V9.30963L21.0434 9.10926L21.0802 8.86684L21.1166 8.62416L21.1554 8.49364C21.1768 8.42175 21.2007 8.33763 21.2089 8.30679C21.217 8.2762 21.2512 8.18799 21.2849 8.11101C21.3185 8.03402 21.3784 7.91496 21.4182 7.84665L21.4903 7.722L21.5788 7.63022L21.6675 7.5382L21.7613 7.48007L21.8551 7.4217L21.9754 7.38448C22.0417 7.36409 22.159 7.33757 22.2357 7.32559L22.3754 7.30367L22.5804 7.31412L22.7853 7.32433L23.0277 7.37301L23.2699 7.42145L23.3683 7.45842C23.4226 7.47856 23.4693 7.49512 23.4723 7.49512C23.4751 7.49512 23.4881 7.42578 23.5011 7.34115C23.5141 7.25652 23.5371 7.11707 23.5524 7.03141C23.5677 6.94602 23.5766 6.8721 23.572 6.86776C23.5677 6.86318 23.4947 6.8517 23.4101 6.84201C23.3257 6.83233 23.0961 6.81524 22.9 6.80377L22.5431 6.78339L22.2915 6.80276L22.0402 6.82213L21.8538 6.86114L21.6675 6.90039L21.5474 6.94858C21.4814 6.97509 21.3848 7.02275 21.3325 7.05461C21.2805 7.08648 21.214 7.12931 21.1852 7.14996C21.1561 7.17035 21.0682 7.2504 20.9897 7.32789L20.8469 7.46861L20.7674 7.58536C20.7235 7.6496 20.6476 7.78369 20.5989 7.88337L20.5102 8.06435L20.4421 8.26013C20.4046 8.36796 20.3524 8.54437 20.3258 8.6522L20.2779 8.84798L20.2603 9.0254L20.243 9.20257V9.43608L20.2433 9.66932L20.2608 9.80494L20.2784 9.94057L20.3343 10.0803L20.3901 10.2199L20.4546 10.3206L20.5191 10.4216L20.6216 10.5228L20.724 10.6237L20.8324 10.6811L20.941 10.7384L21.0835 10.7782C21.1617 10.7999 21.2749 10.8249 21.3348 10.8338C21.395 10.8425 21.5362 10.8506 21.6491 10.8519H21.6489ZM24.7138 10.845L24.9654 10.8379L25.1237 10.7973L25.2822 10.7566L25.3847 10.7081C25.4411 10.6814 25.5333 10.6288 25.5897 10.5911C25.646 10.5534 25.7332 10.4818 25.7834 10.4318C25.8339 10.3818 25.9083 10.2967 25.9491 10.2426C25.9899 10.1883 26.0258 10.1465 26.0289 10.1496C26.032 10.1526 26.0225 10.2388 26.008 10.3413C25.9935 10.4438 25.9815 10.5802 25.9812 10.6444L25.981 10.7609H26.3228H26.6649L26.6754 10.495L26.6858 10.2291L26.7345 9.88371C26.7615 9.69405 26.8049 9.41261 26.8309 9.25864C26.8571 9.10467 26.9025 8.8444 26.9318 8.68024C26.9614 8.51581 27.0078 8.25988 27.0353 8.11101L27.0855 7.84028L27.0871 7.60652L27.0889 7.37276L27.0361 7.26492L26.9833 7.15684L26.9117 7.08802L26.8401 7.01919L26.7225 6.95953L26.6053 6.89988L26.4301 6.86087L26.255 6.82188L26.0139 6.80352L25.7727 6.78516L25.4622 6.80455C25.2914 6.815 25.051 6.83589 24.9282 6.85093L24.7046 6.87796L24.5522 6.87872L24.3997 6.87923L24.3775 6.98656C24.3653 7.04544 24.3314 7.1859 24.3023 7.29807C24.273 7.41048 24.2519 7.50506 24.2552 7.50838C24.2585 7.51169 24.3401 7.49333 24.4362 7.46733C24.5325 7.44133 24.7372 7.39876 24.8909 7.3725L25.1703 7.32483L25.4219 7.31439L25.6735 7.30393L25.8354 7.33248L25.9975 7.36077L26.1056 7.41431L26.214 7.46785L26.2744 7.55809L26.3351 7.64858L26.334 7.79108L26.3333 7.93357L26.3012 8.0901L26.269 8.24636L25.5986 8.24891L24.9282 8.25121L24.7087 8.31163C24.5881 8.34477 24.4543 8.38861 24.4117 8.40926C24.3691 8.42991 24.3266 8.44673 24.3169 8.44673C24.3074 8.44673 24.2355 8.48675 24.1573 8.53544L24.015 8.62416L23.9031 8.73606C23.8414 8.79775 23.7627 8.89003 23.728 8.94127C23.6936 8.99276 23.6373 9.09983 23.6031 9.17962L23.5411 9.32468L23.5126 9.48756L23.4843 9.65047V9.82151V9.99256L23.5113 10.1348L23.5386 10.2773L23.5891 10.3701C23.6169 10.4211 23.6676 10.496 23.7023 10.5363L23.765 10.6097L23.8764 10.6775L23.9878 10.7453L24.1155 10.7815C24.1856 10.8014 24.2924 10.8254 24.3528 10.8351L24.4624 10.8524L24.714 10.845H24.7138ZM24.9468 10.3232L24.7976 10.3311L24.699 10.3059C24.6447 10.2921 24.5624 10.2613 24.516 10.2373L24.4316 10.1937L24.3854 10.1389C24.3602 10.1088 24.3215 10.0497 24.2995 10.0073L24.2595 9.93062L24.2516 9.75115L24.244 9.57169L24.2756 9.46284C24.2929 9.40293 24.3337 9.29917 24.3661 9.23213L24.4249 9.11002L24.5379 8.99787L24.6511 8.88544L24.7709 8.82758L24.8909 8.76972L25.0398 8.73427L25.1889 8.69884H25.6549H26.1207L26.1502 8.71109L26.1796 8.72332L26.1548 8.86964C26.1411 8.95019 26.1087 9.09575 26.0824 9.19339C26.0564 9.29077 26.0103 9.43429 25.98 9.51179C25.9499 9.58954 25.9249 9.65837 25.9249 9.66448C25.9249 9.67086 25.8943 9.72744 25.8571 9.7904L25.789 9.90461L25.6771 10.0155C25.6157 10.0764 25.5586 10.1264 25.5504 10.1264C25.5423 10.1264 25.5045 10.1476 25.4668 10.173L25.398 10.2197L25.2468 10.2676L25.0959 10.3155L24.9468 10.3232ZM31.0118 10.8519L31.189 10.8539L31.3567 10.8267C31.449 10.8119 31.5663 10.7877 31.6175 10.7731C31.6687 10.7586 31.761 10.7209 31.8225 10.6892L31.9344 10.6319L32.0305 10.5473L32.1266 10.4624L32.228 10.327C32.2836 10.2526 32.3341 10.1792 32.3399 10.1639L32.3509 10.1358L32.3415 10.2291C32.3364 10.2804 32.3246 10.3645 32.3157 10.4157C32.3065 10.467 32.2938 10.5656 32.2869 10.635L32.2747 10.7609H32.6402H33.0058V10.635V10.509L33.0614 10.0331C33.0919 9.77129 33.1373 9.42281 33.1621 9.25864C33.1868 9.09448 33.225 8.85919 33.2469 8.73606C33.2689 8.61294 33.3076 8.39039 33.3331 8.24152C33.3586 8.09265 33.4047 7.83238 33.4356 7.66311C33.4664 7.49359 33.5159 7.2249 33.5452 7.06583C33.5748 6.90676 33.6207 6.65899 33.6472 6.51521C33.6737 6.37169 33.7211 6.11957 33.7527 5.9554C33.7843 5.79123 33.8302 5.56027 33.8552 5.44225C33.8799 5.32422 33.9 5.22124 33.9 5.21359V5.19957H33.5013H33.1024L33.0907 5.31633C33.0843 5.38031 33.0537 5.59239 33.0229 5.78741C32.992 5.98242 32.9418 6.29318 32.9112 6.478C32.8806 6.66281 32.8511 6.84201 32.8457 6.87617L32.8358 6.93837L32.8041 6.92487C32.7868 6.91747 32.693 6.89147 32.5956 6.867L32.4187 6.82238L32.1765 6.80352L31.9344 6.78466L31.7294 6.80377L31.5242 6.82289L31.3381 6.87005L31.1518 6.91721L30.9746 7.00389L30.7977 7.09031L30.6672 7.18693L30.5366 7.2838L30.4242 7.40463C30.3623 7.47116 30.2725 7.58128 30.2251 7.64909L30.139 7.77272L30.0378 7.9838C29.9819 8.10004 29.9141 8.25376 29.8871 8.32565C29.8598 8.39728 29.8119 8.5566 29.7806 8.67947L29.7237 8.90278L29.6954 9.19263L29.6674 9.48273L29.6885 9.71597L29.7097 9.94923L29.7347 10.0331C29.7482 10.0792 29.7772 10.1616 29.7989 10.2161L29.8382 10.3148L29.9098 10.4122L29.9817 10.5093L30.0635 10.5766L30.1453 10.6439L30.2572 10.6995C30.3187 10.73 30.4219 10.7696 30.4864 10.7871C30.5512 10.805 30.6559 10.8261 30.7194 10.8346C30.7829 10.8427 30.9144 10.8506 31.0118 10.8519ZM31.3297 10.3222L31.189 10.3298L31.0939 10.3127C31.0416 10.3033 30.9583 10.2781 30.9083 10.2567L30.8176 10.2177L30.7411 10.155L30.6649 10.0922L30.608 9.98338L30.5512 9.87453L30.5254 9.75319L30.4994 9.63186L30.5017 9.38917L30.504 9.14674L30.5338 8.93209L30.5639 8.71745L30.6106 8.56807C30.6363 8.48599 30.6575 8.40849 30.6577 8.396C30.6577 8.38351 30.6832 8.31621 30.7141 8.24662C30.7449 8.17728 30.7964 8.06996 30.8285 8.00827C30.8606 7.94684 30.9205 7.85072 30.9618 7.7949C31.0031 7.73907 31.0766 7.6552 31.1252 7.6083C31.1739 7.56139 31.2512 7.49997 31.2971 7.47167L31.3804 7.42017L31.527 7.36945L31.6733 7.31871L31.9808 7.31846H32.2884L32.4654 7.36766C32.5627 7.39468 32.666 7.42603 32.695 7.43751L32.7478 7.4579L32.7374 7.50914C32.7318 7.53744 32.7096 7.66108 32.6882 7.78446C32.6667 7.90758 32.6247 8.14262 32.5946 8.30679C32.5643 8.47121 32.5181 8.71873 32.4916 8.85741C32.4651 8.99608 32.4269 9.17223 32.4065 9.24922C32.3861 9.3262 32.3573 9.43301 32.3425 9.48629C32.3277 9.53957 32.2925 9.6321 32.2642 9.6915C32.2362 9.75115 32.1867 9.83757 32.1546 9.88371C32.1225 9.93011 32.0682 9.99409 32.0338 10.026C31.9996 10.0581 31.9254 10.1149 31.8691 10.1524L31.7666 10.2207L31.6185 10.2676L31.4704 10.3148L31.3297 10.3222ZM3.90599 10.7609H4.35873L4.3911 10.5603C4.40895 10.4499 4.44387 10.238 4.4686 10.0892C4.49332 9.9403 4.53947 9.66321 4.57108 9.4733C4.60269 9.28338 4.6501 9.00195 4.67636 8.84798C4.70261 8.69401 4.74442 8.45539 4.76915 8.31723C4.79387 8.17932 4.81886 8.0618 4.82472 8.05619L4.83517 8.04574H6.05241H7.2699L7.28342 8.05926L7.29693 8.07276L7.27577 8.18034C7.2643 8.23974 7.22988 8.42252 7.19955 8.58694C7.16921 8.75111 7.11797 9.0282 7.08611 9.20257C7.05399 9.37719 7.00759 9.62496 6.98312 9.75319C6.95865 9.88141 6.90894 10.1504 6.87274 10.3505C6.83654 10.5506 6.80697 10.7247 6.80697 10.7377L6.80723 10.7609H7.26175H7.71627L7.73641 10.6444C7.74762 10.5802 7.76547 10.4647 7.77618 10.3877C7.78663 10.3107 7.81263 10.147 7.83328 10.0239C7.85418 9.90053 7.89573 9.65709 7.92582 9.48273C7.95564 9.30811 8.00611 9.01011 8.03747 8.82019C8.06882 8.63027 8.11522 8.35317 8.14097 8.2043C8.16646 8.05543 8.21183 7.80357 8.24191 7.6445C8.27199 7.48518 8.32196 7.21649 8.35306 7.04722C8.38441 6.87796 8.43106 6.62177 8.45681 6.478C8.48281 6.33422 8.52997 6.07394 8.56158 5.89957C8.59345 5.72495 8.63372 5.52127 8.6508 5.44684L8.68241 5.31174H8.22203H7.76164L7.74915 5.40019C7.74227 5.44913 7.72009 5.58552 7.6997 5.70354C7.67956 5.82157 7.6426 6.03163 7.61787 6.17005C7.59289 6.30873 7.54751 6.57307 7.51692 6.75789C7.48633 6.9427 7.44733 7.18718 7.43025 7.30138L7.39915 7.50889L6.72336 7.52264L6.04782 7.53641L5.4819 7.52291C5.17065 7.51552 4.9142 7.50812 4.91216 7.50634C4.90986 7.50455 4.92057 7.4319 4.93561 7.34498C4.95065 7.2583 4.9792 7.10739 4.99883 7.00976C5.01871 6.91238 5.05619 6.71914 5.08219 6.58072C5.10819 6.44204 5.13776 6.26998 5.1477 6.19809C5.1579 6.1262 5.1788 6.00665 5.19435 5.93222C5.21016 5.85778 5.23973 5.701 5.26038 5.58374C5.28103 5.46673 5.30295 5.35736 5.30907 5.3413L5.32054 5.31174H4.86398H4.40742L4.3781 5.47489C4.36204 5.56462 4.34063 5.69285 4.33043 5.75963C4.32024 5.82617 4.28633 6.04029 4.25498 6.23531C4.22337 6.43032 4.17697 6.72016 4.15173 6.87923C4.1265 7.0383 4.08036 7.32814 4.04951 7.52316C4.01841 7.71817 3.96717 8.02051 3.93582 8.19487C3.90421 8.36949 3.85858 8.61727 3.83436 8.74549C3.81014 8.87372 3.764 9.11718 3.73163 9.2867C3.69951 9.45596 3.65235 9.69533 3.62711 9.81846C3.60187 9.94158 3.57409 10.0843 3.56517 10.1358C3.5565 10.1871 3.52744 10.3352 3.50118 10.4647C3.47467 10.5944 3.45325 10.714 3.45325 10.7306V10.7609H3.90599ZM8.91796 10.7609H9.31869L9.32991 10.7313C9.33628 10.7153 9.34138 10.6727 9.34138 10.6367C9.34138 10.601 9.36662 10.4147 9.39721 10.223C9.42805 10.0313 9.47903 9.71903 9.51039 9.52937C9.54175 9.33946 9.58814 9.06236 9.61338 8.91348C9.63887 8.76461 9.68374 8.51683 9.71331 8.36286C9.74313 8.20889 9.78851 7.96952 9.81451 7.8311C9.84051 7.69243 9.89175 7.42885 9.9282 7.2453C9.96466 7.06151 9.99907 6.90397 10.0047 6.89479L10.0149 6.87847L9.60956 6.88357L9.20424 6.88866L9.17033 7.13109C9.15172 7.26466 9.11119 7.52902 9.08009 7.71894C9.04924 7.90885 9.00208 8.1987 8.97582 8.36286C8.94957 8.52703 8.90343 8.79163 8.8736 8.9507C8.84378 9.10977 8.79815 9.35348 8.77215 9.4919C8.74614 9.63058 8.69949 9.87402 8.66839 10.0331C8.63729 10.1922 8.59574 10.4022 8.57586 10.4996C8.55597 10.5972 8.53456 10.6959 8.52844 10.7191L8.51697 10.7609H8.91796ZM18.2918 10.7609H18.6898L18.7015 10.5924C18.7081 10.4996 18.7308 10.3127 18.7517 10.1771C18.7726 10.0415 18.8155 9.77103 18.8471 9.57602C18.8784 9.381 18.9368 9.05625 18.9768 8.85461C19.0168 8.65297 19.0622 8.45233 19.0775 8.409C19.0928 8.36566 19.1053 8.31876 19.1053 8.30473C19.1053 8.29046 19.1351 8.21399 19.1716 8.13446C19.2083 8.05467 19.2763 7.93282 19.323 7.86348L19.4079 7.7373L19.5216 7.63201L19.6353 7.52647L19.7755 7.45943L19.9157 7.39238L20.1301 7.39366L20.3442 7.39469L20.4497 7.42629C20.5076 7.44362 20.5601 7.45764 20.5662 7.45764C20.5724 7.45764 20.5772 7.43802 20.5772 7.41354C20.5772 7.38933 20.5981 7.26646 20.6239 7.14053C20.6493 7.0146 20.6705 6.906 20.6705 6.89963C20.6705 6.893 20.6096 6.86929 20.5354 6.8466C20.461 6.82392 20.3582 6.80021 20.307 6.79409L20.2139 6.78236L20.0929 6.80403C20.0261 6.81576 19.9272 6.84176 19.8726 6.8619C19.8183 6.88178 19.7283 6.92741 19.6727 6.96285C19.6174 6.99828 19.5313 7.06762 19.4813 7.11657C19.4313 7.16577 19.3472 7.26467 19.2944 7.33656C19.2419 7.40819 19.1866 7.48391 19.1721 7.5043L19.1453 7.54177L19.1614 7.46708C19.1703 7.42604 19.1953 7.29169 19.2167 7.16857C19.2381 7.04544 19.26 6.92996 19.2654 6.91186L19.2753 6.87923H18.9202H18.5649V6.9241C18.5649 6.94883 18.544 7.09796 18.5182 7.2555C18.4927 7.41304 18.4504 7.67611 18.4244 7.84028C18.3984 8.00445 18.352 8.28996 18.3217 8.47478C18.2913 8.6596 18.2449 8.92419 18.2189 9.06262C18.1929 9.20129 18.1468 9.44474 18.1162 9.60381C18.0859 9.76287 18.0351 10.0234 18.0038 10.1825C17.9724 10.3415 17.935 10.5294 17.9204 10.6C17.9059 10.6704 17.8939 10.7357 17.8939 10.7446V10.7609H18.2918ZM27.7356 10.7609H28.1424V10.6362V10.5116L28.1893 10.2024C28.2151 10.0323 28.2577 9.76287 28.2837 9.60381C28.3099 9.44474 28.3425 9.24336 28.3563 9.15592C28.3701 9.06874 28.4065 8.87984 28.4371 8.73606C28.468 8.59254 28.5062 8.43704 28.5223 8.3909C28.5386 8.34476 28.5518 8.29633 28.5521 8.28308C28.5523 8.27008 28.5868 8.1862 28.6291 8.09673L28.7058 7.93409L28.8073 7.79949L28.9085 7.66464L29.0194 7.58102C29.0803 7.53514 29.1784 7.47421 29.2373 7.44566L29.3441 7.39391L29.5771 7.39545L29.8101 7.39697L29.9019 7.42655L29.9934 7.45611L30.009 7.44644L30.0243 7.43699L30.0253 7.37734C30.0255 7.34471 30.0454 7.22287 30.0694 7.10663L30.113 6.89529L30.064 6.87617C30.037 6.86546 29.973 6.84354 29.9218 6.82748L29.8287 6.79817L29.661 6.79842L29.4933 6.79893L29.3566 6.84712L29.22 6.89529L29.1172 6.95724L29.0148 7.01919L28.8814 7.15914L28.7479 7.29909L28.6762 7.40768C28.6367 7.46733 28.6021 7.51373 28.599 7.51042C28.5962 7.5071 28.6176 7.38269 28.6467 7.23382C28.676 7.08495 28.7002 6.94423 28.7007 6.92129L28.7015 6.87923H28.3566H28.0119V6.89121C28.0119 6.89758 27.9948 7.0174 27.9737 7.1571C27.9528 7.2968 27.9107 7.56649 27.8801 7.7564C27.8495 7.94632 27.7993 8.25273 27.7687 8.43755C27.7379 8.62236 27.6917 8.88672 27.6657 9.0254C27.64 9.16407 27.5941 9.40752 27.5638 9.56659C27.5334 9.72566 27.4837 9.98186 27.4531 10.1358C27.4225 10.2898 27.382 10.4935 27.3631 10.5883L27.3287 10.7609H27.7356ZM9.70591 6.207L9.8191 6.20752L9.90909 6.17668L9.99907 6.14609L10.0786 6.06528L10.1581 5.98421L10.2002 5.87664L10.242 5.7688L10.2435 5.61025L10.2451 5.45169L10.2079 5.38973L10.1704 5.32779L10.1056 5.28751L10.0406 5.24724H9.90067H9.76047L9.66513 5.29006L9.56979 5.33263L9.51447 5.39229L9.45915 5.45169L9.41556 5.55416L9.37223 5.6569L9.36381 5.81674L9.35566 5.97656L9.39619 6.0561L9.43672 6.13563L9.51472 6.17106L9.59273 6.20651L9.70591 6.207Z"
        fill="#B7C2D2"
      />
    </svg>
  )
}

/**
 * Elo
 *
 * ![Elo](https://i.imgur.com/YTOdC6d.png)
 */
export function Elo({
  width = 40,
  height = 15,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 40 15"
      className={cn(className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Elo</title>
      <path
        d="M6.64923 3.32029C7.0831 3.17499 7.5468 3.09698 8.02987 3.09698C10.1345 3.09698 11.8916 4.59438 12.2944 6.58555L15.2785 5.97528C14.5938 2.59352 11.6087 0.046875 8.02987 0.046875C7.20877 0.046875 6.42057 0.180456 5.68359 0.427472L6.64923 3.32029Z"
        fill="#B7C2D2"
      />
      <path
        d="M3.12584 13.0049L5.14429 10.7198C4.24315 9.92039 3.67494 8.75414 3.67494 7.45482C3.67494 6.15601 4.24264 4.99026 5.14276 4.1916L3.12405 1.90625C1.59377 3.26369 0.628906 5.24645 0.628906 7.45482C0.628906 9.6642 1.59505 11.6475 3.12584 13.0049Z"
        fill="#D7DDE6"
      />
      <path
        d="M12.292 8.33203C11.8882 10.3209 10.1324 11.8163 8.02851 11.8163C7.54468 11.8163 7.07996 11.738 6.6466 11.5919L5.67969 14.4853C6.41717 14.7325 7.20665 14.8654 8.02851 14.8654C11.604 14.8654 14.5886 12.3241 15.2759 8.94409L12.292 8.33203Z"
        fill="#D7DDE6"
      />
      <path
        d="M23.8533 9.91716C23.8522 9.91869 23.8517 9.9192 23.8512 9.92047L23.7658 9.86235C23.5216 10.2603 23.141 10.5817 22.6595 10.79C21.7435 11.1892 20.8949 11.0867 20.2859 10.5514L20.2298 10.6363L20.2288 10.635L19.189 12.1918C19.447 12.371 19.7238 12.5237 20.0149 12.6451C21.1628 13.1223 22.3373 13.1001 23.4943 12.5964C24.3307 12.2339 24.9874 11.6794 25.4366 10.9774L23.8533 9.91716ZM20.6092 6.07629C19.6433 6.49232 19.1444 7.4006 19.2471 8.46591L23.3424 6.70034C22.6388 5.87083 21.7219 5.59654 20.6092 6.07629ZM17.8904 10.8188C17.7923 10.6603 17.6595 10.4061 17.5794 10.2198C17.1071 9.12105 17.0844 7.98411 17.4833 6.89254C17.9218 5.69519 18.7607 4.77875 19.8429 4.31225C21.2052 3.72517 22.711 3.84142 24.0161 4.61637C24.8446 5.09256 25.4322 5.82801 25.8786 6.86782C25.9357 7.00089 25.9849 7.14364 26.0341 7.26422L17.8904 10.8188Z"
        fill="#B7C2D2"
      />
      <path
        d="M28.8778 2.01562V10.6719L30.2213 11.2169L29.4578 13.0009L27.9749 12.3835C27.6417 12.2387 27.4154 12.0176 27.2436 11.7681C27.0802 11.5139 26.957 11.1652 26.957 10.6956V2.01562H28.8778Z"
        fill="#B7C2D2"
      />
      <path
        d="M32.3607 8.46838C32.3612 7.73166 32.6865 7.07065 33.2004 6.62123L31.8218 5.08203C30.8868 5.91026 30.2987 7.11884 30.2969 8.46634C30.2953 9.81537 30.8829 11.0255 31.818 11.8555L33.1943 10.3142C32.6832 9.8638 32.3599 9.20382 32.3607 8.46838Z"
        fill="#B7C2D2"
      />
      <path
        d="M34.806 10.9253C34.5345 10.9248 34.274 10.8796 34.0296 10.7981L33.3711 12.7594C33.821 12.9106 34.3038 12.9927 34.8045 12.9934C36.9869 12.9952 38.8101 11.4443 39.2325 9.38197L37.2084 8.96875C36.9787 10.0863 35.9899 10.9265 34.806 10.9253Z"
        fill="#B7C2D2"
      />
      <path
        d="M34.8147 3.94922C34.314 3.94871 33.833 4.03029 33.3828 4.17993L34.0359 6.14255C34.2804 6.06174 34.5417 6.01662 34.8129 6.01662C35.9996 6.01789 36.9884 6.86295 37.2125 7.98383L39.2365 7.57213C38.8207 5.50754 36.9999 3.95075 34.8147 3.94922Z"
        fill="#B7C2D2"
      />
    </svg>
  )
}

/**
 * American Express
 *
 * ![American Express](https://i.imgur.com/VLLcPno.png)
 */
export function AmericanExpress({
  width = 41,
  height = 13,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 41 13"
      className={cn(className)}
      role="img"
      {...props}
    >
      <title className="sr-only">American Express</title>
      <path
        d="M11.2813 2.63795C11.2291 2.76133 11.1769 2.88496 11.1295 3.01319C10.7927 3.8919 10.4559 4.7757 10.1239 5.6544C10.0859 5.75892 10.029 5.80175 9.91046 5.80175C9.65906 5.79232 9.40766 5.79232 9.161 5.80175C9.04241 5.80175 8.99025 5.76377 8.94756 5.65925C8.58705 4.69974 8.22183 3.7448 7.85658 2.78988C7.83761 2.73762 7.80916 2.68537 7.78069 2.63795C7.76646 2.63795 7.75224 2.64254 7.73801 2.64738V2.80415C7.73801 3.74939 7.73801 4.69489 7.73801 5.64013C7.73801 5.7732 7.70006 5.81603 7.5625 5.81119C7.27791 5.80175 6.98855 5.8066 6.70396 5.81119C6.5996 5.81119 6.56641 5.77805 6.56641 5.67837C6.56641 4.2911 6.56641 2.90383 6.56641 1.51656C6.56641 1.41688 6.60434 1.38375 6.70396 1.38375C7.24944 1.38375 7.79965 1.38375 8.34516 1.38375C8.45898 1.38375 8.49219 1.44544 8.52541 1.53568C8.83371 2.35754 9.14203 3.17939 9.4551 3.99641C9.47881 4.05836 9.50726 4.1152 9.54996 4.20545C9.5974 4.08691 9.63533 4.0061 9.66854 3.92529C9.96736 3.13198 10.2615 2.33842 10.5555 1.54511C10.5982 1.42632 10.6552 1.37891 10.788 1.37891C11.3003 1.38375 11.8078 1.38375 12.3201 1.37891C12.4529 1.37891 12.5003 1.41204 12.5003 1.54995C12.5003 2.91811 12.5003 4.28626 12.5003 5.64982C12.5003 5.76377 12.4719 5.81118 12.3438 5.8066C12.0592 5.79691 11.7698 5.79691 11.4853 5.8066C11.3524 5.8066 11.3287 5.75893 11.3287 5.64982C11.3287 4.70917 11.3287 3.76852 11.3287 2.82786V2.65197C11.3287 2.65197 11.2908 2.64738 11.2765 2.64254L11.2813 2.63795Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M37.7093 4.10187C37.7188 3.98792 37.733 3.92139 37.733 3.85485C37.733 3.09494 37.733 2.33477 37.733 1.57945C37.733 1.37984 37.733 1.375 37.9416 1.375C38.212 1.375 38.4825 1.375 38.7576 1.375C38.8713 1.375 38.9141 1.4084 38.9141 1.52234C38.9141 2.90018 38.9141 4.27776 38.9141 5.65534C38.9141 5.7647 38.8809 5.80269 38.7621 5.80269C38.378 5.79784 37.989 5.79784 37.6048 5.80269C37.4911 5.80269 37.4246 5.76471 37.3629 5.67447C36.7937 4.84318 36.2244 4.01648 35.6506 3.18518C35.608 3.12324 35.5604 3.06639 35.4752 3.01413C35.4752 3.07098 35.4655 3.12324 35.4655 3.18034C35.4655 3.99735 35.4655 4.81921 35.4655 5.64107C35.4655 5.7647 35.4324 5.80754 35.2996 5.80754C35.0054 5.79785 34.7161 5.79785 34.4221 5.80754C34.2939 5.80754 34.2656 5.76955 34.2656 5.65076C34.2656 4.28261 34.2656 2.9142 34.2656 1.54605C34.2656 1.40839 34.313 1.375 34.4459 1.375C34.8489 1.37984 35.2473 1.37984 35.6506 1.375C35.7645 1.375 35.8308 1.41324 35.8925 1.50348C36.4426 2.30622 37.0024 3.10921 37.5574 3.91195C37.5954 3.96421 37.638 4.01163 37.7045 4.10187H37.7093Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.2618 4.19374C21.5321 4.47873 21.7788 4.73543 22.0207 4.99188C22.2673 5.24833 22.5093 5.50962 22.7701 5.78519C22.7037 5.78519 22.6515 5.79463 22.6041 5.79463C22.3195 5.79463 22.0254 5.77092 21.7456 5.79947C21.4135 5.83745 21.2096 5.71407 21.0104 5.47165C20.6925 5.08213 20.3415 4.71632 20 4.34108C19.9099 4.24141 19.5873 4.17003 19.4688 4.23656C19.4308 4.26027 19.4119 4.33623 19.4119 4.38849C19.4119 4.80197 19.4024 5.21519 19.4119 5.62383C19.4119 5.75664 19.3692 5.79463 19.2316 5.79463C18.9423 5.7852 18.6482 5.79004 18.3541 5.79463C18.2497 5.79463 18.207 5.77092 18.207 5.66182C18.207 4.27939 18.207 2.89696 18.207 1.51453C18.207 1.40033 18.2497 1.36719 18.3636 1.36719C19.279 1.37178 20.1993 1.36719 21.1147 1.38146C21.6886 1.39089 22.2294 1.77098 22.4096 2.25074C22.6231 2.82558 22.4855 3.44325 22.0254 3.81849C21.8594 3.95615 21.6412 4.02752 21.442 4.1272C21.3993 4.1509 21.3471 4.16059 21.2523 4.18915L21.2618 4.19374ZM20.1566 3.28163H20.7684C20.7684 3.28163 20.7874 3.28163 20.8017 3.28163C21.11 3.26277 21.3092 3.08687 21.3139 2.83501C21.3234 2.56429 21.1432 2.37438 20.8254 2.35526C20.3985 2.33639 19.9716 2.34098 19.5447 2.33154C19.445 2.33154 19.4071 2.37896 19.4119 2.4692C19.4119 2.69736 19.4119 2.92067 19.4119 3.14856C19.4119 3.24365 19.445 3.28648 19.5494 3.28163C19.7534 3.28163 19.9573 3.28163 20.1613 3.28163H20.1566Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.4677 9.9519C24.9705 10.4839 25.4542 10.9922 25.9569 11.5197C25.8955 11.5291 25.8575 11.5385 25.8195 11.5385C25.4305 11.5385 25.0369 11.5434 24.6479 11.5385C24.5673 11.5385 24.4677 11.4863 24.4107 11.4294C24.0265 11.0113 23.6376 10.5979 23.2771 10.1658C23.1063 9.95675 22.8976 9.99932 22.6889 10.009C22.6652 10.009 22.6225 10.0992 22.6225 10.1515C22.6178 10.5456 22.6225 10.9354 22.6225 11.3295C22.6225 11.4768 22.5514 11.5482 22.4043 11.5482C22.1339 11.5482 21.8636 11.5482 21.5932 11.5482C21.4746 11.5482 21.4414 11.51 21.4414 11.396C21.4414 10.0184 21.4414 8.64059 21.4414 7.26785C21.4414 7.16793 21.4699 7.12536 21.5837 7.12536C22.4612 7.12536 23.334 7.11108 24.2115 7.13479C24.8756 7.15365 25.4497 7.45293 25.6487 8.07544C25.8955 8.83535 25.5585 9.6098 24.7096 9.88537C24.6432 9.90907 24.5768 9.92819 24.4771 9.96133L24.4677 9.9519ZM23.372 8.08003C23.372 8.08003 23.372 8.08971 23.372 8.0943C23.1727 8.0943 22.9735 8.09915 22.779 8.0943C22.6652 8.0943 22.613 8.12285 22.6178 8.2368C22.6178 8.46011 22.6178 8.67858 22.6178 8.90189C22.6178 9.0064 22.6652 9.04438 22.7695 9.04438C23.2012 9.03495 23.6328 9.04439 24.0645 9.02553C24.3159 9.0161 24.4914 8.85447 24.5056 8.6406C24.5293 8.36528 24.4107 8.17996 24.1356 8.13713C23.8842 8.09915 23.6281 8.10399 23.3767 8.08971L23.372 8.08003Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.4883 3.59356C13.4883 2.90961 13.4883 2.22541 13.4883 1.54146C13.4883 1.41782 13.5215 1.375 13.6543 1.375C14.8401 1.375 16.0212 1.375 17.207 1.375C17.3493 1.375 17.3873 1.42267 17.3778 1.55089C17.3683 1.75509 17.3683 1.96412 17.3778 2.16857C17.3826 2.30138 17.3399 2.33961 17.2023 2.33961C16.4481 2.33477 15.6892 2.33961 14.935 2.33961C14.769 2.33961 14.6883 2.42017 14.6883 2.57694C14.6883 2.69574 14.6978 2.81937 14.6883 2.93816C14.6789 3.06639 14.7405 3.10921 14.8639 3.09952C14.9065 3.09952 14.9492 3.09952 14.9872 3.09952H17.098C17.245 3.09952 17.3161 3.16606 17.3161 3.30397C17.3161 3.49388 17.3067 3.68864 17.3161 3.87881C17.3256 4.02131 17.2782 4.06873 17.1264 4.06873C16.4102 4.06388 15.6987 4.06873 14.9824 4.06873C14.6172 4.06873 14.6978 4.08301 14.6883 4.35373C14.6883 4.45825 14.6931 4.56761 14.6883 4.67212C14.6789 4.7955 14.7263 4.83833 14.8591 4.83833C15.618 4.83833 16.3817 4.83833 17.1454 4.83833C17.3019 4.83833 17.3826 4.9143 17.3826 5.06164C17.3826 5.26583 17.3826 5.47487 17.3826 5.67931C17.3826 5.77899 17.3446 5.80754 17.245 5.80754C16.0402 5.80754 14.8354 5.80754 13.6306 5.80754C13.4978 5.80754 13.493 5.74559 13.493 5.65076C13.493 4.96656 13.493 4.2826 13.493 3.5984L13.4883 3.59356Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26.415 9.33575C26.415 8.65639 26.415 7.97703 26.415 7.29767C26.415 7.16486 26.4433 7.11719 26.5952 7.11719C27.762 7.12203 28.9336 7.12203 30.1006 7.11719C30.2571 7.11719 30.2997 7.16486 30.2903 7.30736C30.2808 7.51639 30.2808 7.73001 30.2903 7.93905C30.2903 8.05784 30.2475 8.09582 30.1243 8.09123C29.3463 8.09123 28.5683 8.09123 27.7951 8.08639C27.6483 8.08639 27.6009 8.12921 27.6149 8.26687C27.6246 8.40478 27.6246 8.54729 27.6149 8.68979C27.6055 8.81317 27.6577 8.84171 27.7763 8.84171C28.5115 8.84171 29.2466 8.84171 29.9818 8.84171C30.1432 8.84171 30.2237 8.92252 30.2237 9.0793C30.2237 9.26921 30.2192 9.45938 30.2237 9.65414C30.2286 9.77752 30.1812 9.81551 30.053 9.81551C29.3083 9.81092 28.5637 9.8155 27.8143 9.81092C27.6623 9.81092 27.596 9.84405 27.6103 10.0008C27.6246 10.1245 27.6103 10.2527 27.6103 10.3761C27.6103 10.5711 27.6103 10.5711 27.8188 10.5711C28.1462 10.5711 28.4783 10.5711 28.8056 10.5711C29.2372 10.5711 29.6736 10.5711 30.1052 10.5711C30.2429 10.5711 30.2903 10.6137 30.2854 10.7467C30.276 10.9606 30.2808 11.1791 30.2854 11.3929C30.2854 11.4926 30.2475 11.5354 30.1384 11.5354C28.943 11.5354 27.7477 11.5354 26.5572 11.5354C26.4339 11.5354 26.4102 11.4832 26.4102 11.3787C26.4102 10.6945 26.4102 10.0105 26.4102 9.32631L26.415 9.33575Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.76425 8.83984H8.07729C8.78406 8.83984 9.49556 8.83984 10.2023 8.83984C10.3257 8.83984 10.3683 8.86839 10.3636 8.99177C10.3541 9.21049 10.3541 9.43381 10.3636 9.65686C10.3683 9.7805 10.3257 9.81848 10.1928 9.81848C9.44812 9.81364 8.70343 9.81848 7.95396 9.81363C7.80219 9.81363 7.73578 9.84703 7.75 10.0038C7.76425 10.1369 7.76425 10.2745 7.75 10.4124C7.73578 10.5549 7.80219 10.5832 7.93026 10.5832C8.23384 10.5786 8.53266 10.5832 8.83624 10.5832C9.30583 10.5832 9.77541 10.5832 10.245 10.5832C10.3826 10.5832 10.4253 10.6261 10.4205 10.7591C10.411 10.973 10.4158 11.1915 10.4205 11.4051C10.4205 11.505 10.3873 11.5479 10.2782 11.5479C9.0829 11.5479 7.89232 11.5479 6.69698 11.5479C6.5879 11.5479 6.55469 11.5096 6.55469 11.4051C6.55469 10.0227 6.55469 8.64024 6.55469 7.25781C6.55469 7.16298 6.58316 7.125 6.6875 7.125C7.88756 7.125 9.08764 7.125 10.283 7.125C10.3873 7.125 10.4205 7.16298 10.4158 7.25781C10.4158 7.49081 10.4063 7.71871 10.4158 7.95145C10.4205 8.07509 10.3683 8.10363 10.2497 8.10363C9.4766 8.10363 8.70817 8.10364 7.935 8.09879C7.78322 8.09879 7.73104 8.13677 7.74526 8.28412C7.75949 8.4646 7.74526 8.64509 7.74526 8.84928L7.76425 8.83984Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.25896 5.79612C5.82733 5.79612 5.42415 5.79612 5.0162 5.79127C4.96879 5.79127 4.90238 5.72958 4.87865 5.67733C4.77431 5.46345 4.67943 5.24498 4.59406 5.02626C4.5561 4.93143 4.4992 4.8886 4.38535 4.8886C3.75448 4.89344 3.12363 4.89344 2.49276 4.8886C2.38366 4.8886 2.33148 4.92659 2.29354 5.01683C2.20341 5.24014 2.10855 5.46344 2.0042 5.68191C1.98522 5.72473 1.93305 5.78643 1.8951 5.78643C1.49192 5.79611 1.08399 5.79127 0.652344 5.79127C0.780413 5.51086 0.894254 5.25441 1.00809 4.99796C1.53935 3.83885 2.0706 2.68431 2.59712 1.5252C2.64928 1.4064 2.71569 1.35899 2.85324 1.36358C3.27067 1.37302 3.68807 1.36843 4.1055 1.36358C4.20036 1.36358 4.25728 1.38729 4.29996 1.47753C4.94031 2.88392 5.58541 4.29005 6.23051 5.69618C6.23999 5.71989 6.24474 5.74386 6.25896 5.79127V5.79612ZM4.11973 3.93852C3.89204 3.42078 3.67859 2.92649 3.46515 2.4373C3.44616 2.4373 3.43193 2.4373 3.41297 2.4373C3.19952 2.93133 2.98131 3.42537 2.75838 3.94336H4.11499L4.11973 3.93852Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28.3796 5.77603C28.5552 5.39594 28.7163 5.03497 28.8825 4.67375C29.3521 3.64286 29.8263 2.61681 30.2912 1.58591C30.3624 1.4243 30.4526 1.36261 30.6374 1.36745C31.0313 1.38173 31.4297 1.37204 31.8281 1.36745C31.923 1.36745 31.9798 1.396 32.0178 1.4814C32.663 2.89237 33.3079 4.30335 33.9531 5.70949C33.9626 5.72861 33.9626 5.74747 33.9769 5.7903H33.4882C33.2557 5.7903 33.0186 5.78546 32.7861 5.7903C32.677 5.7903 32.625 5.75232 32.587 5.66208C32.4968 5.44336 32.3974 5.22973 32.3071 5.00642C32.2691 4.91618 32.2123 4.8782 32.1078 4.8782C31.4771 4.8782 30.8462 4.88279 30.2153 4.8782C30.1016 4.8782 30.0493 4.92077 30.0065 5.01586C29.9165 5.23432 29.8263 5.45304 29.722 5.66666C29.6983 5.71892 29.6223 5.77603 29.5703 5.78087C29.2002 5.7903 28.8303 5.78546 28.4604 5.78087C28.4413 5.78087 28.4224 5.77118 28.375 5.76175L28.3796 5.77603ZM30.4857 3.93271H31.8376C31.6145 3.41981 31.4011 2.92551 31.1878 2.43632C31.1687 2.43632 31.1498 2.43632 31.1355 2.43632C30.9222 2.92551 30.7085 3.41497 30.4857 3.93271Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39.5463 7.11706C39.3898 7.44488 39.2524 7.73957 39.1053 8.02916C39.0862 8.06714 39.0008 8.08626 38.9488 8.08626C38.3415 8.08626 37.7392 8.08626 37.1319 8.08626C37.0799 8.08626 37.0277 8.08626 36.9754 8.08626C36.7384 8.11481 36.5818 8.27617 36.5961 8.47118C36.6055 8.67537 36.7763 8.8273 37.0228 8.8273C37.3881 8.8273 37.7534 8.81303 38.1185 8.83215C38.3844 8.84643 38.6594 8.889 38.9108 8.96981C39.2998 9.09345 39.5369 9.37844 39.6128 9.76796C39.7265 10.3239 39.6128 10.818 39.1433 11.1932C38.8917 11.3974 38.5929 11.5068 38.2656 11.5116C37.4118 11.5256 36.5533 11.5162 35.6996 11.5256C35.581 11.5256 35.5476 11.4831 35.5476 11.3737C35.5525 11.1695 35.5573 10.9605 35.5476 10.756C35.5382 10.6041 35.5856 10.5567 35.747 10.5567C36.449 10.5661 37.1557 10.5567 37.8577 10.5567C37.9525 10.5567 38.0474 10.5567 38.1376 10.5376C38.3178 10.509 38.4458 10.3619 38.4555 10.1955C38.4649 10.0292 38.3604 9.88191 38.1899 9.82965C38.1091 9.80594 38.0285 9.79651 37.9431 9.79651C37.5352 9.79651 37.1274 9.80594 36.7241 9.79167C36.3351 9.77281 35.984 9.64916 35.7138 9.35473C35.192 8.79417 35.2868 7.62077 36.2308 7.25955C36.4727 7.16931 36.7429 7.11705 37.004 7.10762C37.7914 7.0885 38.5786 7.10278 39.3661 7.10278H39.5463V7.11706Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34.998 7.11719C34.8415 7.44043 34.7086 7.7397 34.5567 8.02929C34.5378 8.06727 34.443 8.08639 34.3862 8.09123C33.7835 8.09123 33.1766 8.09123 32.5742 8.09123C32.5028 8.09123 32.4271 8.09123 32.356 8.1101C32.1329 8.1672 32.0287 8.31454 32.057 8.52332C32.0807 8.70406 32.242 8.83228 32.4554 8.83687C32.8018 8.83687 33.1432 8.82285 33.4896 8.84171C33.7647 8.85599 34.0446 8.87511 34.3008 8.95567C34.7369 9.08873 35.0026 9.39769 35.0739 9.83947C35.1782 10.4806 34.9551 11.0983 34.2959 11.3787C34.0968 11.4641 33.8689 11.5212 33.6507 11.5258C32.8207 11.5449 31.9955 11.5354 31.1653 11.54C31.0373 11.54 31.0042 11.4926 31.0042 11.3787C31.0087 11.1696 31.0136 10.9558 31.0042 10.7467C30.9993 10.6137 31.0516 10.5757 31.189 10.5757C31.8864 10.5757 32.5882 10.5757 33.2857 10.5757C33.3757 10.5757 33.4611 10.5711 33.5513 10.5614C33.7647 10.5377 33.8881 10.4237 33.9023 10.2433C33.9164 10.0245 33.8169 9.89172 33.5939 9.83947C33.5228 9.82519 33.4516 9.81551 33.3805 9.81551C32.9772 9.81551 32.5788 9.82519 32.1758 9.81092C31.801 9.79664 31.4643 9.67301 31.1987 9.40713C30.6626 8.87027 30.6814 7.57324 31.8436 7.22171C32.0475 7.16001 32.2706 7.13146 32.4888 7.12687C33.2714 7.11719 34.054 7.12687 34.8366 7.12687H35.0122L34.998 7.11719Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.738 7.12109C11.2503 7.12109 11.7246 7.12109 12.1989 7.12109C12.2606 7.12109 12.3317 7.17336 12.3744 7.22077C12.7065 7.58658 13.0385 7.95723 13.3658 8.32763C13.4559 8.42756 13.546 8.42756 13.6409 8.32763C13.9729 7.95723 14.3097 7.58199 14.6418 7.21134C14.675 7.17335 14.7319 7.12594 14.7746 7.12594C15.2442 7.1211 15.709 7.12594 16.2166 7.12594C16.0553 7.30158 15.9225 7.45351 15.7849 7.60086C15.3011 8.12828 14.8173 8.65545 14.3287 9.17804C14.2433 9.26828 14.2576 9.32054 14.3287 9.40135C14.9264 10.0522 15.524 10.703 16.1217 11.3586C16.1691 11.4109 16.2118 11.4631 16.283 11.5439H16.0742C15.6853 11.5439 15.2916 11.5439 14.9027 11.5439C14.7888 11.5439 14.7129 11.5105 14.637 11.4252C14.3002 11.0356 13.954 10.6556 13.6077 10.2709C13.5698 10.2281 13.5318 10.1901 13.4749 10.1378C13.4275 10.1804 13.3848 10.2138 13.3516 10.2518C13.0053 10.6413 12.6543 11.0262 12.3128 11.4203C12.2369 11.5106 12.1563 11.5488 12.0329 11.5439C11.6013 11.5391 11.1696 11.5439 10.6953 11.5439C10.885 11.3349 11.0511 11.1544 11.2171 10.9739C11.6867 10.4608 12.1563 9.94764 12.6306 9.44417C12.7302 9.33966 12.7112 9.27797 12.6258 9.18288C12.0709 8.58892 11.5206 7.99037 10.9704 7.39182C10.8993 7.31101 10.8281 7.23505 10.7285 7.12594L10.738 7.12109Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5212 9.3221C16.5212 8.63816 16.5212 7.95395 16.5212 7.27459C16.5212 7.16064 16.5497 7.11782 16.6777 7.11782C17.5553 7.12266 18.428 7.10838 19.3056 7.1275C20.0597 7.14152 20.6242 7.53129 20.7997 8.20097C21.0606 9.18929 20.3586 10.0728 19.3008 10.0823C18.8312 10.0823 18.3616 10.0871 17.892 10.0823C17.7545 10.0823 17.7118 10.1203 17.7118 10.2533C17.7213 10.6286 17.7118 11.0086 17.7165 11.3839C17.7165 11.5027 17.6786 11.5407 17.5553 11.5407C17.2612 11.5361 16.9718 11.5312 16.6777 11.5407C16.5449 11.5407 16.5117 11.4932 16.5117 11.3745C16.5165 10.6903 16.5117 10.0063 16.5117 9.32694L16.5212 9.3221ZM18.4992 9.10848C18.6984 9.10848 18.8929 9.10848 19.0921 9.10848C19.4241 9.10848 19.6423 8.91831 19.6471 8.62388C19.6518 8.31517 19.4384 8.09645 19.1016 8.09186C18.6842 8.08217 18.2668 8.09186 17.8541 8.09186C17.7545 8.09186 17.7165 8.125 17.7165 8.22467C17.7165 8.48137 17.7165 8.73783 17.7165 8.99428C17.7165 9.08477 17.7497 9.11791 17.8446 9.11791C18.0628 9.11791 18.281 9.11791 18.4992 9.11791V9.10848Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28.2155 4.82184C28.0542 5.14483 27.9165 5.42983 27.7743 5.71508C27.7554 5.74822 27.708 5.79105 27.6746 5.79105C27.1625 5.80991 26.6549 5.78621 26.1854 5.54862C25.5687 5.23992 25.2461 4.72217 25.1417 4.07595C25.0611 3.59619 25.0848 3.11159 25.2651 2.6507C25.545 1.9382 26.0951 1.5107 26.8634 1.42046C27.4849 1.34908 28.1204 1.37763 28.7514 1.37279C28.7894 1.37279 28.8559 1.43932 28.8559 1.47731C28.8653 1.73401 28.8559 1.99045 28.8605 2.2469C28.8605 2.36111 28.7942 2.3657 28.7088 2.3657C28.3578 2.3657 28.0113 2.36111 27.6606 2.3657C27.4849 2.3657 27.3047 2.37997 27.1339 2.41337C26.7023 2.49877 26.4224 2.76006 26.3465 3.17328C26.2991 3.43941 26.2991 3.72926 26.3465 3.99056C26.4461 4.51314 26.8589 4.7933 27.4612 4.81242C27.6983 4.817 27.9356 4.81242 28.2107 4.81242L28.2155 4.82184Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23.2196 3.57929V1.58887C23.2196 1.44637 23.2955 1.375 23.4473 1.375C23.7129 1.375 23.9785 1.375 24.2442 1.375C24.358 1.375 24.4007 1.4084 24.4007 1.52234C24.4007 2.90477 24.4007 4.28719 24.4007 5.66962C24.4007 5.77898 24.3533 5.80269 24.2489 5.80269C23.9548 5.80269 23.6655 5.79326 23.3714 5.80269C23.2433 5.80269 23.2148 5.75528 23.2148 5.64592C23.2148 4.95712 23.2148 4.26833 23.2148 3.57929H23.2196Z"
        fill="white"
        stroke="#B7C2D2"
        strokeWidth="1.2746"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.2813 2.63795C11.2291 2.76133 11.1769 2.88496 11.1295 3.01319C10.7927 3.8919 10.4559 4.7757 10.1239 5.6544C10.0859 5.75892 10.029 5.80175 9.91046 5.80175C9.65906 5.79232 9.40766 5.79232 9.161 5.80175C9.04241 5.80175 8.99025 5.76377 8.94756 5.65925C8.58705 4.69974 8.22183 3.7448 7.85658 2.78988C7.83761 2.73762 7.80916 2.68537 7.78069 2.63795C7.76646 2.63795 7.75224 2.64254 7.73801 2.64738V2.80415C7.73801 3.74939 7.73801 4.69489 7.73801 5.64013C7.73801 5.7732 7.70006 5.81603 7.5625 5.81119C7.27791 5.80175 6.98855 5.8066 6.70396 5.81119C6.5996 5.81119 6.56641 5.77805 6.56641 5.67837C6.56641 4.2911 6.56641 2.90383 6.56641 1.51656C6.56641 1.41688 6.60434 1.38375 6.70396 1.38375C7.24944 1.38375 7.79965 1.38375 8.34516 1.38375C8.45898 1.38375 8.49219 1.44544 8.52541 1.53568C8.83371 2.35754 9.14203 3.17939 9.4551 3.99641C9.47881 4.05836 9.50726 4.1152 9.54996 4.20545C9.5974 4.08691 9.63533 4.0061 9.66854 3.92529C9.96736 3.13198 10.2615 2.33842 10.5555 1.54511C10.5982 1.42632 10.6552 1.37891 10.788 1.37891C11.3003 1.38375 11.8078 1.38375 12.3201 1.37891C12.4529 1.37891 12.5003 1.41204 12.5003 1.54995C12.5003 2.91811 12.5003 4.28626 12.5003 5.64982C12.5003 5.76377 12.4719 5.81118 12.3438 5.8066C12.0592 5.79691 11.7698 5.79691 11.4853 5.8066C11.3524 5.8066 11.3287 5.75893 11.3287 5.64982C11.3287 4.70917 11.3287 3.76852 11.3287 2.82786V2.65197C11.3287 2.65197 11.2908 2.64738 11.2765 2.64254L11.2813 2.63795Z"
        fill="white"
      />
      <path
        d="M37.7093 4.10187C37.7188 3.98792 37.733 3.92139 37.733 3.85485C37.733 3.09494 37.733 2.33477 37.733 1.57945C37.733 1.37984 37.733 1.375 37.9416 1.375C38.212 1.375 38.4825 1.375 38.7576 1.375C38.8713 1.375 38.9141 1.4084 38.9141 1.52234C38.9141 2.90018 38.9141 4.27776 38.9141 5.65534C38.9141 5.7647 38.8809 5.80269 38.7621 5.80269C38.378 5.79784 37.989 5.79784 37.6048 5.80269C37.4911 5.80269 37.4246 5.76471 37.3629 5.67447C36.7937 4.84318 36.2244 4.01648 35.6506 3.18518C35.608 3.12324 35.5604 3.06639 35.4752 3.01413C35.4752 3.07098 35.4655 3.12324 35.4655 3.18034C35.4655 3.99735 35.4655 4.81921 35.4655 5.64107C35.4655 5.7647 35.4324 5.80754 35.2996 5.80754C35.0054 5.79785 34.7161 5.79785 34.4221 5.80754C34.2939 5.80754 34.2656 5.76955 34.2656 5.65076C34.2656 4.28261 34.2656 2.9142 34.2656 1.54605C34.2656 1.40839 34.313 1.375 34.4459 1.375C34.8489 1.37984 35.2473 1.37984 35.6506 1.375C35.7645 1.375 35.8308 1.41324 35.8925 1.50348C36.4426 2.30622 37.0024 3.10921 37.5574 3.91195C37.5954 3.96421 37.638 4.01163 37.7045 4.10187H37.7093Z"
        fill="white"
      />
      <path
        d="M21.2618 4.19374C21.5321 4.47873 21.7788 4.73543 22.0207 4.99188C22.2673 5.24833 22.5093 5.50962 22.7701 5.78519C22.7037 5.78519 22.6515 5.79463 22.6041 5.79463C22.3195 5.79463 22.0254 5.77092 21.7456 5.79947C21.4135 5.83745 21.2096 5.71407 21.0104 5.47165C20.6925 5.08213 20.3415 4.71632 20 4.34108C19.9099 4.24141 19.5873 4.17003 19.4688 4.23656C19.4308 4.26027 19.4119 4.33623 19.4119 4.38849C19.4119 4.80197 19.4024 5.21519 19.4119 5.62383C19.4119 5.75664 19.3692 5.79463 19.2316 5.79463C18.9423 5.7852 18.6482 5.79004 18.3541 5.79463C18.2497 5.79463 18.207 5.77092 18.207 5.66182C18.207 4.27939 18.207 2.89696 18.207 1.51453C18.207 1.40033 18.2497 1.36719 18.3636 1.36719C19.279 1.37178 20.1993 1.36719 21.1147 1.38146C21.6886 1.39089 22.2294 1.77098 22.4096 2.25074C22.6231 2.82558 22.4855 3.44325 22.0254 3.81849C21.8594 3.95615 21.6412 4.02752 21.442 4.1272C21.3993 4.1509 21.3471 4.16059 21.2523 4.18915L21.2618 4.19374ZM20.1566 3.28163H20.7684C20.7684 3.28163 20.7874 3.28163 20.8017 3.28163C21.11 3.26277 21.3092 3.08687 21.3139 2.83501C21.3234 2.56429 21.1432 2.37438 20.8254 2.35526C20.3985 2.33639 19.9716 2.34098 19.5447 2.33154C19.445 2.33154 19.4071 2.37896 19.4119 2.4692C19.4119 2.69736 19.4119 2.92067 19.4119 3.14856C19.4119 3.24365 19.445 3.28648 19.5494 3.28163C19.7534 3.28163 19.9573 3.28163 20.1613 3.28163H20.1566Z"
        fill="white"
      />
      <path
        d="M24.4677 9.9519C24.9705 10.4839 25.4542 10.9922 25.9569 11.5197C25.8955 11.5291 25.8575 11.5385 25.8195 11.5385C25.4305 11.5385 25.0369 11.5434 24.6479 11.5385C24.5673 11.5385 24.4677 11.4863 24.4107 11.4294C24.0265 11.0113 23.6376 10.5979 23.2771 10.1658C23.1063 9.95675 22.8976 9.99932 22.6889 10.009C22.6652 10.009 22.6225 10.0992 22.6225 10.1515C22.6178 10.5456 22.6225 10.9354 22.6225 11.3295C22.6225 11.4768 22.5514 11.5482 22.4043 11.5482C22.1339 11.5482 21.8636 11.5482 21.5932 11.5482C21.4746 11.5482 21.4414 11.51 21.4414 11.396C21.4414 10.0184 21.4414 8.64059 21.4414 7.26785C21.4414 7.16793 21.4699 7.12536 21.5837 7.12536C22.4612 7.12536 23.334 7.11108 24.2115 7.13479C24.8756 7.15365 25.4497 7.45293 25.6487 8.07544C25.8955 8.83535 25.5585 9.6098 24.7096 9.88537C24.6432 9.90907 24.5768 9.92819 24.4771 9.96133L24.4677 9.9519ZM23.372 8.08003C23.372 8.08003 23.372 8.08971 23.372 8.0943C23.1727 8.0943 22.9735 8.09915 22.779 8.0943C22.6652 8.0943 22.613 8.12285 22.6178 8.2368C22.6178 8.46011 22.6178 8.67858 22.6178 8.90189C22.6178 9.0064 22.6652 9.04438 22.7695 9.04438C23.2012 9.03495 23.6328 9.04439 24.0645 9.02553C24.3159 9.0161 24.4914 8.85447 24.5056 8.6406C24.5293 8.36528 24.4107 8.17996 24.1356 8.13713C23.8842 8.09915 23.6281 8.10399 23.3767 8.08971L23.372 8.08003Z"
        fill="white"
      />
      <path
        d="M13.4883 3.59356C13.4883 2.90961 13.4883 2.22541 13.4883 1.54146C13.4883 1.41782 13.5215 1.375 13.6543 1.375C14.8401 1.375 16.0212 1.375 17.207 1.375C17.3493 1.375 17.3873 1.42267 17.3778 1.55089C17.3683 1.75509 17.3683 1.96412 17.3778 2.16857C17.3826 2.30138 17.3399 2.33961 17.2023 2.33961C16.4481 2.33477 15.6892 2.33961 14.935 2.33961C14.769 2.33961 14.6883 2.42017 14.6883 2.57694C14.6883 2.69574 14.6978 2.81937 14.6883 2.93816C14.6789 3.06639 14.7405 3.10921 14.8639 3.09952C14.9065 3.09952 14.9492 3.09952 14.9872 3.09952H17.098C17.245 3.09952 17.3161 3.16606 17.3161 3.30397C17.3161 3.49388 17.3067 3.68864 17.3161 3.87881C17.3256 4.02131 17.2782 4.06873 17.1264 4.06873C16.4102 4.06388 15.6987 4.06873 14.9824 4.06873C14.6172 4.06873 14.6978 4.08301 14.6883 4.35373C14.6883 4.45825 14.6931 4.56761 14.6883 4.67212C14.6789 4.7955 14.7263 4.83833 14.8591 4.83833C15.618 4.83833 16.3817 4.83833 17.1454 4.83833C17.3019 4.83833 17.3826 4.9143 17.3826 5.06164C17.3826 5.26583 17.3826 5.47487 17.3826 5.67931C17.3826 5.77899 17.3446 5.80754 17.245 5.80754C16.0402 5.80754 14.8354 5.80754 13.6306 5.80754C13.4978 5.80754 13.493 5.74559 13.493 5.65076C13.493 4.96656 13.493 4.2826 13.493 3.5984L13.4883 3.59356Z"
        fill="white"
      />
      <path
        d="M26.415 9.33575C26.415 8.65639 26.415 7.97703 26.415 7.29767C26.415 7.16486 26.4433 7.11719 26.5952 7.11719C27.762 7.12203 28.9336 7.12203 30.1006 7.11719C30.2571 7.11719 30.2997 7.16486 30.2903 7.30736C30.2808 7.51639 30.2808 7.73001 30.2903 7.93905C30.2903 8.05784 30.2475 8.09582 30.1243 8.09123C29.3463 8.09123 28.5683 8.09123 27.7951 8.08639C27.6483 8.08639 27.6009 8.12921 27.6149 8.26687C27.6246 8.40478 27.6246 8.54729 27.6149 8.68979C27.6055 8.81317 27.6577 8.84171 27.7763 8.84171C28.5115 8.84171 29.2466 8.84171 29.9818 8.84171C30.1432 8.84171 30.2237 8.92252 30.2237 9.0793C30.2237 9.26921 30.2192 9.45938 30.2237 9.65414C30.2286 9.77752 30.1812 9.81551 30.053 9.81551C29.3083 9.81092 28.5637 9.8155 27.8143 9.81092C27.6623 9.81092 27.596 9.84405 27.6103 10.0008C27.6246 10.1245 27.6103 10.2527 27.6103 10.3761C27.6103 10.5711 27.6103 10.5711 27.8188 10.5711C28.1462 10.5711 28.4783 10.5711 28.8056 10.5711C29.2372 10.5711 29.6736 10.5711 30.1052 10.5711C30.2429 10.5711 30.2903 10.6137 30.2854 10.7467C30.276 10.9606 30.2808 11.1791 30.2854 11.3929C30.2854 11.4926 30.2475 11.5354 30.1384 11.5354C28.943 11.5354 27.7477 11.5354 26.5572 11.5354C26.4339 11.5354 26.4102 11.4832 26.4102 11.3787C26.4102 10.6945 26.4102 10.0105 26.4102 9.32631L26.415 9.33575Z"
        fill="white"
      />
      <path
        d="M7.76425 8.83984H8.07729C8.78406 8.83984 9.49556 8.83984 10.2023 8.83984C10.3257 8.83984 10.3683 8.86839 10.3636 8.99177C10.3541 9.21049 10.3541 9.43381 10.3636 9.65686C10.3683 9.7805 10.3257 9.81848 10.1928 9.81848C9.44812 9.81364 8.70343 9.81848 7.95396 9.81363C7.80219 9.81363 7.73578 9.84703 7.75 10.0038C7.76425 10.1369 7.76425 10.2745 7.75 10.4124C7.73578 10.5549 7.80219 10.5832 7.93026 10.5832C8.23384 10.5786 8.53266 10.5832 8.83624 10.5832C9.30583 10.5832 9.77541 10.5832 10.245 10.5832C10.3826 10.5832 10.4253 10.6261 10.4205 10.7591C10.411 10.973 10.4158 11.1915 10.4205 11.4051C10.4205 11.505 10.3873 11.5479 10.2782 11.5479C9.0829 11.5479 7.89232 11.5479 6.69698 11.5479C6.5879 11.5479 6.55469 11.5096 6.55469 11.4051C6.55469 10.0227 6.55469 8.64024 6.55469 7.25781C6.55469 7.16298 6.58316 7.125 6.6875 7.125C7.88756 7.125 9.08764 7.125 10.283 7.125C10.3873 7.125 10.4205 7.16298 10.4158 7.25781C10.4158 7.49081 10.4063 7.71871 10.4158 7.95145C10.4205 8.07509 10.3683 8.10363 10.2497 8.10363C9.4766 8.10363 8.70817 8.10364 7.935 8.09879C7.78322 8.09879 7.73104 8.13677 7.74526 8.28412C7.75949 8.4646 7.74526 8.64509 7.74526 8.84928L7.76425 8.83984Z"
        fill="white"
      />
      <path
        d="M6.25896 5.79612C5.82733 5.79612 5.42415 5.79612 5.0162 5.79127C4.96879 5.79127 4.90238 5.72958 4.87865 5.67733C4.77431 5.46345 4.67943 5.24498 4.59406 5.02626C4.5561 4.93143 4.4992 4.8886 4.38535 4.8886C3.75448 4.89344 3.12363 4.89344 2.49276 4.8886C2.38366 4.8886 2.33148 4.92659 2.29354 5.01683C2.20341 5.24014 2.10855 5.46344 2.0042 5.68191C1.98522 5.72473 1.93305 5.78643 1.8951 5.78643C1.49192 5.79611 1.08399 5.79127 0.652344 5.79127C0.780413 5.51086 0.894254 5.25441 1.00809 4.99796C1.53935 3.83885 2.0706 2.68431 2.59712 1.5252C2.64928 1.4064 2.71569 1.35899 2.85324 1.36358C3.27067 1.37302 3.68807 1.36843 4.1055 1.36358C4.20036 1.36358 4.25728 1.38729 4.29996 1.47753C4.94031 2.88392 5.58541 4.29005 6.23051 5.69618C6.23999 5.71989 6.24474 5.74386 6.25896 5.79127V5.79612ZM4.11973 3.93852C3.89204 3.42078 3.67859 2.92649 3.46515 2.4373C3.44616 2.4373 3.43193 2.4373 3.41297 2.4373C3.19952 2.93133 2.98131 3.42537 2.75838 3.94336H4.11499L4.11973 3.93852Z"
        fill="white"
      />
      <path
        d="M28.3796 5.77603C28.5552 5.39594 28.7163 5.03497 28.8825 4.67375C29.3521 3.64286 29.8263 2.61681 30.2912 1.58591C30.3624 1.4243 30.4526 1.36261 30.6374 1.36745C31.0313 1.38173 31.4297 1.37204 31.8281 1.36745C31.923 1.36745 31.9798 1.396 32.0178 1.4814C32.663 2.89237 33.3079 4.30335 33.9531 5.70949C33.9626 5.72861 33.9626 5.74747 33.9769 5.7903H33.4882C33.2557 5.7903 33.0186 5.78546 32.7861 5.7903C32.677 5.7903 32.625 5.75232 32.587 5.66208C32.4968 5.44336 32.3974 5.22973 32.3071 5.00642C32.2691 4.91618 32.2123 4.8782 32.1078 4.8782C31.4771 4.8782 30.8462 4.88279 30.2153 4.8782C30.1016 4.8782 30.0493 4.92077 30.0065 5.01586C29.9165 5.23432 29.8263 5.45304 29.722 5.66666C29.6983 5.71892 29.6223 5.77603 29.5703 5.78087C29.2002 5.7903 28.8303 5.78546 28.4604 5.78087C28.4413 5.78087 28.4224 5.77118 28.375 5.76175L28.3796 5.77603ZM30.4857 3.93271H31.8376C31.6145 3.41981 31.4011 2.92551 31.1878 2.43632C31.1687 2.43632 31.1498 2.43632 31.1355 2.43632C30.9222 2.92551 30.7085 3.41497 30.4857 3.93271Z"
        fill="white"
      />
      <path
        d="M39.5463 7.11706C39.3898 7.44488 39.2524 7.73957 39.1053 8.02916C39.0862 8.06714 39.0008 8.08626 38.9488 8.08626C38.3415 8.08626 37.7392 8.08626 37.1319 8.08626C37.0799 8.08626 37.0277 8.08626 36.9754 8.08626C36.7384 8.11481 36.5818 8.27617 36.5961 8.47118C36.6055 8.67537 36.7763 8.8273 37.0228 8.8273C37.3881 8.8273 37.7534 8.81303 38.1185 8.83215C38.3844 8.84643 38.6594 8.889 38.9108 8.96981C39.2998 9.09345 39.5369 9.37844 39.6128 9.76796C39.7265 10.3239 39.6128 10.818 39.1433 11.1932C38.8917 11.3974 38.5929 11.5068 38.2656 11.5116C37.4118 11.5256 36.5533 11.5162 35.6996 11.5256C35.581 11.5256 35.5476 11.4831 35.5476 11.3737C35.5525 11.1695 35.5573 10.9605 35.5476 10.756C35.5382 10.6041 35.5856 10.5567 35.747 10.5567C36.449 10.5661 37.1557 10.5567 37.8577 10.5567C37.9525 10.5567 38.0474 10.5567 38.1376 10.5376C38.3178 10.509 38.4458 10.3619 38.4555 10.1955C38.4649 10.0292 38.3604 9.88191 38.1899 9.82965C38.1091 9.80594 38.0285 9.79651 37.9431 9.79651C37.5352 9.79651 37.1274 9.80594 36.7241 9.79167C36.3351 9.77281 35.984 9.64916 35.7138 9.35473C35.192 8.79417 35.2868 7.62077 36.2308 7.25955C36.4727 7.16931 36.7429 7.11705 37.004 7.10762C37.7914 7.0885 38.5786 7.10278 39.3661 7.10278H39.5463V7.11706Z"
        fill="white"
      />
      <path
        d="M34.998 7.11719C34.8415 7.44043 34.7086 7.7397 34.5567 8.02929C34.5378 8.06727 34.443 8.08639 34.3862 8.09123C33.7835 8.09123 33.1766 8.09123 32.5742 8.09123C32.5028 8.09123 32.4271 8.09123 32.356 8.1101C32.1329 8.1672 32.0287 8.31454 32.057 8.52332C32.0807 8.70406 32.242 8.83228 32.4554 8.83687C32.8018 8.83687 33.1432 8.82285 33.4896 8.84171C33.7647 8.85599 34.0446 8.87511 34.3008 8.95567C34.7369 9.08873 35.0026 9.39769 35.0739 9.83947C35.1782 10.4806 34.9551 11.0983 34.2959 11.3787C34.0968 11.4641 33.8689 11.5212 33.6507 11.5258C32.8207 11.5449 31.9955 11.5354 31.1653 11.54C31.0373 11.54 31.0042 11.4926 31.0042 11.3787C31.0087 11.1696 31.0136 10.9558 31.0042 10.7467C30.9993 10.6137 31.0516 10.5757 31.189 10.5757C31.8864 10.5757 32.5882 10.5757 33.2857 10.5757C33.3757 10.5757 33.4611 10.5711 33.5513 10.5614C33.7647 10.5377 33.8881 10.4237 33.9023 10.2433C33.9164 10.0245 33.8169 9.89172 33.5939 9.83947C33.5228 9.82519 33.4516 9.81551 33.3805 9.81551C32.9772 9.81551 32.5788 9.82519 32.1758 9.81092C31.801 9.79664 31.4643 9.67301 31.1987 9.40713C30.6626 8.87027 30.6814 7.57324 31.8436 7.22171C32.0475 7.16001 32.2706 7.13146 32.4888 7.12687C33.2714 7.11719 34.054 7.12687 34.8366 7.12687H35.0122L34.998 7.11719Z"
        fill="white"
      />
      <path
        d="M10.738 7.12109C11.2503 7.12109 11.7246 7.12109 12.1989 7.12109C12.2606 7.12109 12.3317 7.17336 12.3744 7.22077C12.7065 7.58658 13.0385 7.95723 13.3658 8.32763C13.4559 8.42756 13.546 8.42756 13.6409 8.32763C13.9729 7.95723 14.3097 7.58199 14.6418 7.21134C14.675 7.17335 14.7319 7.12594 14.7746 7.12594C15.2442 7.1211 15.709 7.12594 16.2166 7.12594C16.0553 7.30158 15.9225 7.45351 15.7849 7.60086C15.3011 8.12828 14.8173 8.65545 14.3287 9.17804C14.2433 9.26828 14.2576 9.32054 14.3287 9.40135C14.9264 10.0522 15.524 10.703 16.1217 11.3586C16.1691 11.4109 16.2118 11.4631 16.283 11.5439H16.0742C15.6853 11.5439 15.2916 11.5439 14.9027 11.5439C14.7888 11.5439 14.7129 11.5105 14.637 11.4252C14.3002 11.0356 13.954 10.6556 13.6077 10.2709C13.5698 10.2281 13.5318 10.1901 13.4749 10.1378C13.4275 10.1804 13.3848 10.2138 13.3516 10.2518C13.0053 10.6413 12.6543 11.0262 12.3128 11.4203C12.2369 11.5106 12.1563 11.5488 12.0329 11.5439C11.6013 11.5391 11.1696 11.5439 10.6953 11.5439C10.885 11.3349 11.0511 11.1544 11.2171 10.9739C11.6867 10.4608 12.1563 9.94764 12.6306 9.44417C12.7302 9.33966 12.7112 9.27797 12.6258 9.18288C12.0709 8.58892 11.5206 7.99037 10.9704 7.39182C10.8993 7.31101 10.8281 7.23505 10.7285 7.12594L10.738 7.12109Z"
        fill="white"
      />
      <path
        d="M16.5212 9.3221C16.5212 8.63816 16.5212 7.95395 16.5212 7.27459C16.5212 7.16064 16.5497 7.11782 16.6777 7.11782C17.5553 7.12266 18.428 7.10838 19.3056 7.1275C20.0597 7.14152 20.6242 7.53129 20.7997 8.20097C21.0606 9.18929 20.3586 10.0728 19.3008 10.0823C18.8312 10.0823 18.3616 10.0871 17.892 10.0823C17.7545 10.0823 17.7118 10.1203 17.7118 10.2533C17.7213 10.6286 17.7118 11.0086 17.7165 11.3839C17.7165 11.5027 17.6786 11.5407 17.5553 11.5407C17.2612 11.5361 16.9718 11.5312 16.6777 11.5407C16.5449 11.5407 16.5117 11.4932 16.5117 11.3745C16.5165 10.6903 16.5117 10.0063 16.5117 9.32694L16.5212 9.3221ZM18.4992 9.10848C18.6984 9.10848 18.8929 9.10848 19.0921 9.10848C19.4241 9.10848 19.6423 8.91831 19.6471 8.62388C19.6518 8.31517 19.4384 8.09645 19.1016 8.09186C18.6842 8.08217 18.2668 8.09186 17.8541 8.09186C17.7545 8.09186 17.7165 8.125 17.7165 8.22467C17.7165 8.48137 17.7165 8.73783 17.7165 8.99428C17.7165 9.08477 17.7497 9.11791 17.8446 9.11791C18.0628 9.11791 18.281 9.11791 18.4992 9.11791V9.10848Z"
        fill="white"
      />
      <path
        d="M28.2155 4.82184C28.0542 5.14483 27.9165 5.42983 27.7743 5.71508C27.7554 5.74822 27.708 5.79105 27.6746 5.79105C27.1625 5.80991 26.6549 5.78621 26.1854 5.54862C25.5687 5.23992 25.2461 4.72217 25.1417 4.07595C25.0611 3.59619 25.0848 3.11159 25.2651 2.6507C25.545 1.9382 26.0951 1.5107 26.8634 1.42046C27.4849 1.34908 28.1204 1.37763 28.7514 1.37279C28.7894 1.37279 28.8559 1.43932 28.8559 1.47731C28.8653 1.73401 28.8559 1.99045 28.8605 2.2469C28.8605 2.36111 28.7942 2.3657 28.7088 2.3657C28.3578 2.3657 28.0113 2.36111 27.6606 2.3657C27.4849 2.3657 27.3047 2.37997 27.1339 2.41337C26.7023 2.49877 26.4224 2.76006 26.3465 3.17328C26.2991 3.43941 26.2991 3.72926 26.3465 3.99056C26.4461 4.51314 26.8589 4.7933 27.4612 4.81242C27.6983 4.817 27.9356 4.81242 28.2107 4.81242L28.2155 4.82184Z"
        fill="white"
      />
      <path
        d="M23.2196 3.57929V1.58887C23.2196 1.44637 23.2955 1.375 23.4473 1.375C23.7129 1.375 23.9785 1.375 24.2442 1.375C24.358 1.375 24.4007 1.4084 24.4007 1.52234C24.4007 2.90477 24.4007 4.28719 24.4007 5.66962C24.4007 5.77898 24.3533 5.80269 24.2489 5.80269C23.9548 5.80269 23.6655 5.79326 23.3714 5.80269C23.2433 5.80269 23.2148 5.75528 23.2148 5.64592C23.2148 4.95712 23.2148 4.26833 23.2148 3.57929H23.2196Z"
        fill="white"
      />
    </svg>
  )
}

/**
 * Funnel
 *
 * ![Funnel](https://i.imgur.com/10RV3Vc.png)
 */
export function Funnel({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Funnel</title>
      <path
        d="M14.5 13.5L19.707 8.293C19.895 8.105 20 7.851 20 7.586V5C20 4.448 19.552 4 19 4H5C4.448 4 4 4.448 4 5V7.586C4 7.851 4.105 8.106 4.293 8.293L9.5 13.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 13.5V19.749C9.5 20.562 10.264 21.159 11.053 20.962L13.553 20.337C14.109 20.198 14.5 19.698 14.5 19.124V13.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Cloud
 *
 * ![Cloud](https://i.imgur.com/10RV3Vc.png)
 */
export function Cloud({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Cloud</title>
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M14.0201 3.64268C13.3629 3.66448 12.7039 3.8114 12.0914 4.07274C11.4946 4.32733 10.9948 4.64809 10.4125 5.15023C10.3025 5.24507 10.1087 5.37318 9.97737 5.43785C9.85582 5.49771 9.64882 5.56643 9.49677 5.5974C9.3239 5.63261 9.3289 5.63407 9.23501 5.52116C8.93904 5.16527 8.50219 4.80001 8.04869 4.52928C7.12451 3.97755 5.98098 3.77121 4.8908 3.95946C4.56671 4.01543 4.14465 4.13863 3.86389 4.2592C2.81616 4.70917 1.99014 5.48947 1.48463 6.50677C1.17666 7.12653 1.01815 7.77206 1.00144 8.47457C0.975175 9.57929 1.30745 10.6052 1.97456 11.4791C2.05489 11.5844 2.0742 11.6163 2.06574 11.6298C2.03031 11.6865 1.85165 12.0326 1.80936 12.1265C1.32869 13.1929 1.23719 14.3581 1.54136 15.5393C1.75975 16.3873 2.16661 17.1654 2.71633 17.7865C2.84 17.9262 3.08286 18.1653 3.21871 18.2811C3.8952 18.8578 4.76545 19.2656 5.67232 19.4311C5.87272 19.4677 6.19961 19.5085 6.40514 19.5227C6.63038 19.5382 17.746 19.5386 17.979 19.5231C18.6238 19.4801 19.2492 19.3343 19.7998 19.0985C20.8539 18.6469 21.7282 17.8729 22.2834 16.8995C22.4683 16.5752 22.6023 16.2737 22.7258 15.9039C23.094 14.8007 23.0913 13.6426 22.7181 12.5476C22.421 11.6759 21.8721 10.8808 21.1386 10.2596C20.6099 9.81187 20.3835 9.41441 20.2782 8.74877C20.1405 7.879 19.9806 7.34822 19.6767 6.75306C19.2669 5.95046 18.7097 5.31921 17.9365 4.78173C17.4103 4.41594 16.7386 4.10246 16.0692 3.91023C15.3289 3.69766 14.728 3.6192 14.0201 3.64268ZM14.7513 4.40978C15.8771 4.52848 17.0018 4.97842 17.8264 5.63996C18.3621 6.06978 18.7537 6.55142 19.056 7.15258C19.3751 7.78698 19.5446 8.47826 19.5897 9.32943C19.609 9.69515 19.6671 9.88667 19.8277 10.1141C19.8933 10.2071 20.0568 10.3707 20.1654 10.4521C20.2068 10.4831 20.3254 10.5718 20.4289 10.6491C20.8394 10.9558 21.1942 11.3237 21.474 11.7327C21.8882 12.3382 22.1391 13.0204 22.2209 13.7633C22.2433 13.9666 22.2466 14.4493 22.2269 14.6414C22.1322 15.5663 21.7781 16.4466 21.226 17.1298C20.4877 18.0434 19.4429 18.605 18.2084 18.7517L18.0148 18.7748L12.3534 18.7786C8.44091 18.7813 6.62787 18.779 6.48458 18.7711C5.46038 18.7145 4.55263 18.3781 3.79194 17.7731C3.63766 17.6504 3.28578 17.306 3.16305 17.1576C2.83757 16.764 2.56208 16.2707 2.39449 15.7812C2.18627 15.173 2.10601 14.6781 2.11987 14.0878C2.12631 13.8132 2.139 13.687 2.18687 13.4209C2.25391 13.0484 2.39277 12.6379 2.57613 12.2704C2.60268 12.2171 2.62581 12.172 2.62753 12.1701C2.62925 12.1682 2.68313 12.2084 2.74726 12.2593C2.81139 12.3103 2.90632 12.382 2.9582 12.4187C3.04015 12.4767 3.35145 12.681 3.3956 12.7058C3.40832 12.7129 3.39908 12.7399 3.34544 12.8527C3.209 13.1393 3.11712 13.4618 3.07897 13.788C3.06018 13.9485 3.05737 14.3369 3.07378 14.5032C3.10148 14.7838 3.17224 15.1141 3.26652 15.4029C3.52504 16.1948 4.05519 16.8706 4.7371 17.2775C5.21854 17.5647 5.69886 17.7203 6.36396 17.8046C6.50677 17.8227 17.4601 17.8313 17.746 17.8135C18.7733 17.7497 19.6218 17.4016 20.2602 16.7821C20.5869 16.4651 20.8243 16.1147 21.0142 15.6695C21.1507 15.3495 21.2614 14.9054 21.2995 14.5247C21.3137 14.3824 21.3137 14.0804 21.2995 13.921C21.2498 13.3629 21.0548 12.8211 20.7288 12.3349C20.5854 12.121 20.4649 11.9768 20.2523 11.7644C19.9372 11.4497 19.6739 11.2536 19.183 10.9678C19.0303 10.879 18.8424 10.6622 18.7561 10.4753C18.6969 10.3473 18.6869 10.2922 18.6867 10.0933C18.6859 9.44044 18.5946 8.81132 18.4228 8.27542C18.3307 7.98787 18.192 7.6646 18.0657 7.44259C17.9914 7.31216 17.8065 7.03451 17.7253 6.93152C17.1567 6.2106 16.3853 5.7272 15.4272 5.49141C15.06 5.40104 14.7725 5.36215 14.4126 5.35414C13.1265 5.3255 11.9932 5.88286 11.0297 7.01775C10.9251 7.14106 10.8062 7.29591 10.6034 7.57335C10.5158 7.69324 10.349 7.87621 10.3374 7.86513C10.3332 7.86113 10.3181 7.79339 10.3038 7.71459C10.232 7.31902 10.1002 6.90403 9.93237 6.5454C9.90357 6.48385 9.88125 6.43235 9.88278 6.43097C9.88432 6.42959 9.92428 6.41779 9.97159 6.40474C10.2051 6.34035 10.3861 6.21679 10.7133 5.89822C10.9331 5.68429 11.0707 5.56331 11.2615 5.41602C11.9509 4.8841 12.7217 4.55076 13.5362 4.43227C13.6376 4.41752 13.8008 4.40133 13.9663 4.38957C14.0895 4.38083 14.6018 4.39401 14.7513 4.40978ZM6.18654 4.4959C6.91112 4.59455 7.47736 4.80684 8.04341 5.19209C8.37929 5.42069 8.75323 5.77881 8.98392 6.09278C9.30326 6.52742 9.49256 6.90543 9.64845 7.41971C9.77995 7.85352 9.8202 8.13214 9.82028 8.60898C9.82037 9.09031 9.76702 9.42406 9.61534 9.89128C9.37081 10.6445 8.87895 11.3425 8.24448 11.8365C7.46608 12.4425 6.55568 12.7413 5.57362 12.7131C4.76287 12.6897 4.07037 12.4773 3.44703 12.0608C2.87494 11.6785 2.46814 11.2581 2.14194 10.7123C1.57491 9.76343 1.40647 8.63221 1.67569 7.58111C1.79714 7.1069 2.02122 6.61714 2.29266 6.23257C2.4836 5.96205 2.76861 5.65053 3.0115 5.44686C3.67668 4.8891 4.50051 4.55137 5.36931 4.48029C5.54676 4.46576 6.03348 4.47507 6.18654 4.4959ZM7.4584 6.80565C7.44231 6.81278 7.29499 6.94684 7.13099 7.10356C5.97483 8.20852 4.84502 9.27581 4.81212 9.29411C4.7801 9.31192 4.71323 9.31119 4.67733 9.29263C4.66106 9.28421 4.62656 9.25397 4.60066 9.22542C4.57477 9.19687 4.41761 9.03077 4.25142 8.8563C4.08523 8.68183 3.9014 8.48828 3.84292 8.42618C3.74071 8.31766 3.68452 8.27652 3.63767 8.27592C3.59362 8.27536 3.5215 8.32837 3.2812 8.53795C2.67498 9.06665 2.69719 9.04512 2.69719 9.10395C2.69719 9.16337 2.6424 9.09711 3.32032 9.85764C4.01429 10.6362 4.50113 11.1697 4.54198 11.1965C4.58225 11.2229 4.64383 11.226 4.68343 11.2038C4.72511 11.1803 5.42301 10.5406 6.74569 9.31341C7.19642 8.89523 7.89124 8.25379 8.17046 7.9981C8.25622 7.91958 8.33221 7.84224 8.33934 7.82623C8.37219 7.75243 8.35358 7.7025 8.24627 7.57669C8.21853 7.54417 8.08003 7.38207 7.9385 7.21647C7.79696 7.05087 7.66275 6.89278 7.64025 6.86515C7.58436 6.79651 7.52378 6.77669 7.4584 6.80565Z"
        fill="white"
      />
    </svg>
  )
}

/**
 * Cloaker
 *
 * ![Cloaker](https://i.imgur.com/VkyByxQ.png)
 */
export function Cloaker({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Cloaker</title>
      <path
        d="M5.92969 8.99884L6.65099 4.66803C6.81206 3.70363 7.6474 2.99634 8.62481 2.99634H15.2386C16.217 2.99634 17.0513 3.70363 17.2124 4.66803L17.9347 8.99884"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="7.22"
        cy="18.0025"
        r="3.00125"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="16.6497"
        cy="18.0025"
        r="3.00125"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.2188 18.0025C11.1661 16.859 12.7018 16.859 13.6492 18.0025"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.99219 13.0006C7.96526 10.3325 16.0266 10.3325 20.9997 13.0006"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Pages
 *
 * ![Pages](https://i.imgur.com/kenbTGL.png)
 */
export function Pages({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Pages</title>
      <rect
        x="15"
        y="9.99927"
        width="7.00292"
        height="11.0046"
        rx="1"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.9976 17.0022H3.99302C2.88799 17.0022 1.99219 16.1064 1.99219 15.0014V5.99766C1.99219 4.89263 2.88799 3.99683 3.99302 3.99683H17.9989C19.1039 3.99683 19.9997 4.89263 19.9997 5.99766V9.99933"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.99219 20.0034H11.9947"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Dashboard
 *
 * ![Dashboard](https://i.imgur.com/fInJZAP.png)
 */
export function Dashboard({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Dashboard</title>
      <rect
        x="21"
        y="21"
        width="8"
        height="8"
        rx="2.5"
        transform="rotate(180 21 21)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="11"
        y="21"
        width="8"
        height="8"
        rx="2.5"
        transform="rotate(180 11 21)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="3"
        y="3"
        width="8"
        height="8"
        rx="2.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="13"
        y="3"
        width="8"
        height="8"
        rx="2.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Domains
 *
 * ![Domains](https://i.imgur.com/PMSrgKq.png)
 */
export function Domains({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Domains</title>
      <path
        d="M12 21C7.029 21 3 16.971 3 12C3 7.029 7.029 3 12 3C16.971 3 21 7.029 21 12"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3.50781 9H20.3778" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M3.50781 15H11.9978"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.9995 12C15.9995 9.23599 15.2765 6.47199 13.8325 4.05999C12.9855 2.64699 11.0135 2.64699 10.1675 4.05999C7.2775 8.88499 7.2775 15.116 10.1675 19.941C10.5905 20.647 11.2955 21.001 12.0005 21.001"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.1699 19.17L21.6749 18.168C22.1159 17.992 22.1059 17.364 21.6599 17.201L15.6939 15.032C15.2819 14.882 14.8829 15.282 15.0319 15.694L17.2009 21.66C17.3629 22.107 17.9909 22.116 18.1679 21.675L19.1699 19.17Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Leads
 *
 * ![Leads](https://i.imgur.com/VCRitcP.png)
 */
export function Leads({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Leads</title>
      <path
        d="M13.7678 10.9822C14.7441 11.9585 14.7441 13.5415 13.7678 14.5178C12.7915 15.4941 11.2085 15.4941 10.2322 14.5178C9.25592 13.5415 9.25592 11.9585 10.2322 10.9822C11.2085 10.0059 12.7915 10.0059 13.7678 10.9822"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.2521 4.98223C20.2284 5.95854 20.2284 7.54145 19.2521 8.51776C18.2758 9.49407 16.6929 9.49407 15.7166 8.51776C14.7403 7.54145 14.7403 5.95854 15.7166 4.98223C16.6929 4.00592 18.2758 4.00592 19.2521 4.98223"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 12.25C19.533 12.25 21 12.783 22 13.583"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.28339 4.98223C9.2597 5.95854 9.2597 7.54145 8.28339 8.51776C7.30708 9.49407 5.72417 9.49407 4.74786 8.51776C3.77155 7.54145 3.77155 5.95854 4.74786 4.98223C5.72417 4.00592 7.30708 4.00592 8.28339 4.98223"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 13.583C3 12.783 4.467 12.25 6 12.25"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5883 19.75C15.4233 18.849 13.7493 18.25 11.9973 18.25C10.2453 18.25 8.57125 18.849 7.40625 19.75"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Webhooks
 *
 * ![Webhooks](https://i.imgur.com/DkjtXuJ.png)
 */
export function Webhooks({
  width = 24,
  height = 24,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Webhooks</title>
      <path
        d="M10.9955 14.0009V14.0009C13.2056 14.0009 14.9972 12.2093 14.9972 9.99923V9.99923C14.9972 7.78917 13.2056 5.99756 10.9955 5.99756H6.99385C4.78379 5.99756 2.99219 7.78917 2.99219 9.99923V9.99923C2.99219 12.2093 4.78379 14.0009 6.99385 14.0009V14.0009"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.9939 9.99927V9.99927C10.7838 9.99927 8.99219 11.7909 8.99219 14.0009V14.0009C8.99219 16.211 10.7838 18.0026 12.9939 18.0026H16.9955C19.2056 18.0026 20.9972 16.211 20.9972 14.0009V14.0009C20.9972 11.7909 19.2056 9.99927 16.9955 9.99927V9.99927"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * LetterC
 *
 * ![LetterC](https://i.imgur.com/Q4CKejS.png)
 */
export function LetterC({
  width = 18,
  height = 32,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 18 32"
      className={cn(defaultFillColor, noneStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">LetterC</title>
      <path d="M17.0798 24.9861C16.7918 25.6507 16.4263 26.3153 15.9832 26.9798C15.5623 27.6444 15.0196 28.2425 14.355 28.7741C13.7125 29.3058 12.9372 29.7377 12.0289 30.07C11.1207 30.4023 10.0684 30.5684 8.87217 30.5684C7.14426 30.5684 5.71541 30.2694 4.58562 29.6713C3.45583 29.051 2.54756 28.2868 1.86083 27.3786C1.1741 26.4482 0.686735 25.4403 0.398749 24.3548C0.132916 23.2694 0 22.2615 0 21.3311C0 20.4007 0.132916 19.3928 0.398749 18.3073C0.686735 17.2219 1.1741 16.2251 1.86083 15.3168C2.54756 14.4086 3.45583 13.6554 4.58562 13.0573C5.71541 12.4371 7.14426 12.127 8.87217 12.127C10.1349 12.127 11.2204 12.2931 12.1286 12.6254C13.059 12.9576 13.8455 13.3896 14.4879 13.9213C15.1303 14.4529 15.662 15.0732 16.0829 15.782C16.5038 16.4687 16.8472 17.1776 17.113 17.9086L13.1255 18.839C12.9483 18.3295 12.7489 17.8754 12.5274 17.4766C12.3058 17.0558 12.0289 16.7013 11.6966 16.4134C11.3644 16.1032 10.9656 15.8706 10.5004 15.7156C10.0573 15.5384 9.5146 15.4497 8.87217 15.4497C8.09683 15.4497 7.41009 15.6048 6.81197 15.9149C6.236 16.2029 5.74864 16.6127 5.34989 17.1444C4.95114 17.676 4.65207 18.2963 4.4527 19.0051C4.25333 19.714 4.15364 20.4893 4.15364 21.3311C4.15364 22.1729 4.24225 22.9592 4.41947 23.6903C4.61885 24.3991 4.91791 25.0194 5.31666 25.551C5.71541 26.0605 6.20277 26.4703 6.77874 26.7805C7.37686 27.0684 8.07467 27.2124 8.87217 27.2124C9.4703 27.2124 9.99088 27.1238 10.4339 26.9466C10.8991 26.7694 11.2979 26.5368 11.6302 26.2488C11.9846 25.9387 12.2837 25.5843 12.5274 25.1855C12.7711 24.7868 12.9815 24.377 13.1587 23.9561L17.0798 24.9861Z" />
    </svg>
  )
}

/**
 * LetterX
 *
 * ![LetterX](https://i.imgur.com/q0Vd17E.png)
 */
export function LetterX({
  width = 22,
  height = 32,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 22 32"
      className={cn(defaultFillColor, noneStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">LetterX</title>
      <path d="M5.99852 21.6816L0.492873 13.1309H5.37885L10.6809 21.6816L5.07347 30.1451H0.1875L5.99852 21.6816Z" />
      <path d="M15.3687 21.5938L20.8743 30.1445L15.9883 30.1445L10.6863 21.5938L16.2937 13.1302L21.1797 13.1302L15.3687 21.5938Z" />
    </svg>
  )
}

/**
 * Clickmax
 *
 * ![Clickmax](https://i.imgur.com/wDFUEhe.png)
 */
export function Clickmax({
  width = 144,
  height = 32,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 144 32"
      className={cn(defaultFillColor, noneStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Clickmax</title>
      <path d="M17.0798 24.9866C16.7918 25.6512 16.4263 26.3158 15.9832 26.9803C15.5623 27.6449 15.0196 28.243 14.355 28.7746C13.7125 29.3063 12.9372 29.7382 12.0289 30.0705C11.1207 30.4028 10.0684 30.5689 8.87217 30.5689C7.14426 30.5689 5.71541 30.2699 4.58562 29.6718C3.45583 29.0515 2.54756 28.2873 1.86083 27.379C1.1741 26.4487 0.686735 25.4408 0.398749 24.3553C0.132916 23.2699 0 22.262 0 21.3316C0 20.4012 0.132916 19.3933 0.398749 18.3078C0.686735 17.2224 1.1741 16.2255 1.86083 15.3173C2.54756 14.4091 3.45583 13.6559 4.58562 13.0578C5.71541 12.4376 7.14426 12.1274 8.87217 12.1274C10.1349 12.1274 11.2204 12.2936 12.1286 12.6259C13.059 12.9581 13.8455 13.3901 14.4879 13.9217C15.1303 14.4534 15.662 15.0736 16.0829 15.7825C16.5038 16.4692 16.8472 17.1781 17.113 17.9091L13.1255 18.8395C12.9483 18.33 12.7489 17.8759 12.5274 17.4771C12.3058 17.0562 12.0289 16.7018 11.6966 16.4138C11.3644 16.1037 10.9656 15.8711 10.5004 15.7161C10.0573 15.5388 9.5146 15.4502 8.87217 15.4502C8.09683 15.4502 7.41009 15.6053 6.81197 15.9154C6.236 16.2034 5.74864 16.6132 5.34989 17.1449C4.95114 17.6765 4.65207 18.2968 4.4527 19.0056C4.25333 19.7145 4.15364 20.4898 4.15364 21.3316C4.15364 22.1733 4.24225 22.9597 4.41947 23.6908C4.61885 24.3996 4.91791 25.0199 5.31666 25.5515C5.71541 26.061 6.20277 26.4708 6.77874 26.7809C7.37686 27.0689 8.07467 27.2129 8.87217 27.2129C9.4703 27.2129 9.99088 27.1243 10.4339 26.9471C10.8991 26.7699 11.2979 26.5373 11.6302 26.2493C11.9846 25.9392 12.2837 25.5847 12.5274 25.186C12.7711 24.7873 12.9815 24.3775 13.1587 23.9566L17.0798 24.9866Z" />
      <g clipPath="url(#clip0_2209_142323)">
        <path d="M118.88 30.1033C118.282 30.1033 117.795 29.8818 117.418 29.4387C117.064 28.9735 116.887 28.4419 116.887 27.8438V27.6112C116.532 28.2093 116.089 28.7188 115.557 29.1397C115.048 29.5606 114.494 29.9039 113.896 30.1697C113.298 30.4577 112.678 30.6681 112.035 30.8011C111.415 30.934 110.795 30.9894 110.174 30.9672C109.288 30.9672 108.502 30.8121 107.815 30.502C107.128 30.214 106.541 29.8264 106.054 29.339C105.589 28.8517 105.234 28.2979 104.991 27.6776C104.747 27.0352 104.625 26.3817 104.625 25.7172C104.625 24.9862 104.769 24.2773 105.057 23.5906C105.367 22.8817 105.832 22.2504 106.453 21.6966C107.095 21.1428 107.904 20.6998 108.878 20.3675C109.853 20.0352 111.016 19.8802 112.367 19.9023L116.887 19.9355V18.7061C116.887 17.5321 116.565 16.6681 115.923 16.1143C115.303 15.5384 114.394 15.2504 113.198 15.2504C112.024 15.2504 111.127 15.5051 110.507 16.0146C109.908 16.5241 109.609 17.2773 109.609 18.2741H105.622C105.622 17.2108 105.821 16.2915 106.22 15.5162C106.641 14.7188 107.195 14.0763 107.881 13.589C108.59 13.0795 109.41 12.7029 110.34 12.4593C111.271 12.2156 112.268 12.0938 113.331 12.0938C114.394 12.0938 115.402 12.2156 116.355 12.4593C117.307 12.7029 118.127 13.0906 118.814 13.6222C119.523 14.1539 120.077 14.8295 120.475 15.6491C120.896 16.4688 121.107 17.4434 121.107 18.5732V26.8469C121.107 27.2014 121.206 27.4893 121.406 27.7109C121.605 27.9324 121.882 28.0431 122.236 28.0431H122.436V30.1033H118.88ZM111.337 27.4783C111.869 27.4783 112.456 27.3897 113.098 27.2124C113.741 27.0352 114.339 26.7805 114.893 26.4482C115.469 26.0938 115.945 25.6729 116.322 25.1855C116.698 24.676 116.887 24.1112 116.887 23.4909V22.8596L112.5 22.7931C111.858 22.7931 111.304 22.8707 110.839 23.0257C110.374 23.1586 109.986 23.3469 109.676 23.5906C109.366 23.8343 109.133 24.1112 108.978 24.4213C108.845 24.7314 108.779 25.0416 108.779 25.3517C108.779 25.9055 108.989 26.4039 109.41 26.8469C109.853 27.2678 110.495 27.4783 111.337 27.4783Z" />
        <path d="M76.2123 15.749C77.0098 14.3756 77.8737 13.3898 78.8042 12.7917C79.7567 12.1715 80.8644 11.8613 82.1271 11.8613C83.6556 11.8613 84.9294 12.1936 85.9484 12.8582C86.9896 13.5006 87.7871 14.3977 88.3409 15.5496C88.9612 14.5085 89.7698 13.6556 90.7666 12.9911C91.7635 12.3265 92.8379 11.9832 93.9899 11.961C96.7589 11.9167 98.7638 12.6588 100.004 14.1873C101.267 15.6936 101.898 17.931 101.898 20.8993V30.1034H97.6783V20.8993C97.6783 20.1018 97.6118 19.3819 97.4789 18.7395C97.346 18.0749 97.1134 17.5101 96.7811 17.0449C96.4488 16.5575 96.0168 16.181 95.4852 15.9151C94.9535 15.6493 94.2889 15.5164 93.4914 15.5164C92.6275 15.5164 91.9297 15.6493 91.398 15.9151C90.8663 16.181 90.4454 16.5575 90.1353 17.0449C89.8251 17.5101 89.6147 18.0639 89.5039 18.7063C89.3932 19.3265 89.3378 20.0022 89.3378 20.7332V30.1034H85.1177V20.7C85.1177 19.8803 85.0401 19.1382 84.8851 18.4737C84.7522 17.8091 84.5196 17.2442 84.1873 16.7791C83.855 16.2917 83.4008 15.9151 82.8249 15.6493C82.2489 15.3835 81.5289 15.2506 80.665 15.2506C80.0004 15.2506 79.3912 15.4056 78.8374 15.7158C78.2836 16.0259 77.8073 16.4357 77.4085 16.9452C77.0319 17.4547 76.7329 18.0417 76.5113 18.7063C76.312 19.3708 76.2123 20.0575 76.2123 20.7664V30.1034L71.9922 30.0702V12.8249H76.2123V15.749Z" />
        <path d="M52.9531 6.41016H57.1732V20.0004L64.5169 12.8896L69.6674 12.8564L62.6893 19.6681L69.5012 30.0684H64.3839L59.5325 22.7583L57.1732 25.0178V30.0684H52.9531V6.41016Z" />
        <path d="M50.8141 24.9861C50.5261 25.6507 50.1606 26.3153 49.7176 26.9798C49.2967 27.6444 48.7539 28.2425 48.0893 28.7741C47.4469 29.3058 46.6716 29.7377 45.7633 30.07C44.855 30.4023 43.8028 30.5684 42.6065 30.5684C40.8786 30.5684 39.4498 30.2694 38.32 29.6713C37.1902 29.051 36.2819 28.2868 35.5952 27.3786C34.9085 26.4482 34.4211 25.4403 34.1331 24.3548C33.8673 23.2694 33.7344 22.2615 33.7344 21.3311C33.7344 20.4007 33.8673 19.3928 34.1331 18.3073C34.4211 17.2219 34.9085 16.2251 35.5952 15.3168C36.2819 14.4086 37.1902 13.6554 38.32 13.0573C39.4498 12.4371 40.8786 12.127 42.6065 12.127C43.8693 12.127 44.9547 12.2931 45.863 12.6254C46.7934 12.9576 47.5798 13.3896 48.2223 13.9213C48.8647 14.4529 49.3964 15.0732 49.8173 15.782C50.2382 16.4687 50.5815 17.1776 50.8474 17.9086L46.8599 18.839C46.6826 18.3295 46.4833 17.8754 46.2617 17.4766C46.0402 17.0558 45.7633 16.7013 45.431 16.4134C45.0987 16.1032 44.7 15.8706 44.2348 15.7156C43.7917 15.5384 43.249 15.4497 42.6065 15.4497C41.8312 15.4497 41.1445 15.6048 40.5463 15.9149C39.9704 16.2029 39.483 16.6127 39.0843 17.1444C38.6855 17.676 38.3865 18.2963 38.1871 19.0051C37.9877 19.714 37.888 20.4893 37.888 21.3311C37.888 22.1729 37.9766 22.9592 38.1538 23.6903C38.3532 24.3991 38.6523 25.0194 39.051 25.551C39.4498 26.0605 39.9371 26.4703 40.5131 26.7805C41.1112 27.0684 41.809 27.2124 42.6065 27.2124C43.2047 27.2124 43.7253 27.1238 44.1683 26.9466C44.6335 26.7694 45.0323 26.5368 45.3646 26.2488C45.719 25.9387 46.0181 25.5843 46.2617 25.1855C46.5054 24.7868 46.7159 24.377 46.8931 23.9561L50.8141 24.9861Z" />
        <path d="M26.5078 8.57182C26.5078 8.41676 26.541 8.22847 26.6075 8.00695C26.674 7.76328 26.7958 7.54176 26.973 7.34239C27.1502 7.12087 27.3939 6.93258 27.7041 6.77752C28.0142 6.62245 28.4129 6.54492 28.9003 6.54492C29.3655 6.54492 29.7532 6.62245 30.0633 6.77752C30.3735 6.91043 30.6171 7.08764 30.7944 7.30916C30.9937 7.50853 31.1267 7.73005 31.1931 7.97372C31.2596 8.19524 31.2928 8.39461 31.2928 8.57182C31.2928 8.74904 31.2596 8.95948 31.1931 9.20315C31.1267 9.42467 30.9937 9.64619 30.7944 9.86771C30.6171 10.0671 30.3735 10.2443 30.0633 10.3994C29.7532 10.5323 29.3655 10.5987 28.9003 10.5987C28.4129 10.5987 28.0142 10.5212 27.7041 10.3661C27.3939 10.2111 27.1502 10.0339 26.973 9.83448C26.7958 9.61296 26.674 9.39144 26.6075 9.16993C26.541 8.92625 26.5078 8.72689 26.5078 8.57182ZM26.8069 12.6256H31.027V30.037H26.8069V12.6256Z" />
        <path d="M18.4688 4.7168H22.574V30.0697H18.4688V4.7168Z" />
      </g>
      <path d="M128.855 21.6823L123.382 13.1316H128.239L133.51 21.6823L127.935 30.1459H123.078L128.855 21.6823Z" />
      <path d="M138.168 21.5953L143.642 30.146L138.785 30.146L133.514 21.5953L139.088 13.1317L143.945 13.1317L138.168 21.5953Z" />
      <defs>
        <clipPath id="clip0_2209_142323">
          <rect width="105.846" height="32" fill="white" transform="translate(17.2344)" />
        </clipPath>
      </defs>
    </svg>
  )
}

/**
 * Clickmax for Animation
 *
 * ![Clickmax](https://i.imgur.com/uP8OkpA.png)
 */
export function ClickmaxCut({
  width = 107,
  height = 32,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 107 32"
      className={cn(defaultFillColor, noneStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Clickmax</title>
      <g clipPath="url(#clip0_5213_10987)">
        <path d="M101.88 30.1033C101.282 30.1033 100.795 29.8818 100.418 29.4387C100.064 28.9735 99.8865 28.4419 99.8865 27.8438V27.6112C99.5321 28.2093 99.089 28.7188 98.5574 29.1397C98.0479 29.5606 97.494 29.9039 96.8959 30.1697C96.2978 30.4577 95.6775 30.6681 95.0351 30.8011C94.4148 30.934 93.7945 30.9894 93.1743 30.9672C92.2881 30.9672 91.5017 30.8121 90.815 30.502C90.1283 30.214 89.5412 29.8264 89.0538 29.339C88.5886 28.8517 88.2342 28.2979 87.9905 27.6776C87.7468 27.0352 87.625 26.3817 87.625 25.7172C87.625 24.9862 87.769 24.2773 88.057 23.5906C88.3671 22.8817 88.8323 22.2504 89.4526 21.6966C90.095 21.1428 90.9036 20.6998 91.8783 20.3675C92.853 20.0352 94.0161 19.8802 95.3674 19.9023L99.8865 19.9355V18.7061C99.8865 17.5321 99.5653 16.6681 98.9229 16.1143C98.3026 15.5384 97.3943 15.2504 96.1981 15.2504C95.024 15.2504 94.1268 15.5051 93.5065 16.0146C92.9084 16.5241 92.6094 17.2773 92.6094 18.2741H88.6219C88.6219 17.2108 88.8212 16.2915 89.22 15.5162C89.6409 14.7188 90.1947 14.0763 90.8815 13.589C91.5903 13.0795 92.41 12.7029 93.3404 12.4593C94.2708 12.2156 95.2677 12.0938 96.331 12.0938C97.3944 12.0938 98.4023 12.2156 99.3549 12.4593C100.307 12.7029 101.127 13.0906 101.814 13.6222C102.523 14.1539 103.077 14.8295 103.475 15.6491C103.896 16.4688 104.107 17.4434 104.107 18.5732V26.8469C104.107 27.2014 104.206 27.4893 104.406 27.7109C104.605 27.9324 104.882 28.0431 105.236 28.0431H105.436V30.1033H101.88ZM94.3373 27.4783C94.8689 27.4783 95.456 27.3897 96.0984 27.2124C96.7408 27.0352 97.339 26.7805 97.8928 26.4482C98.4688 26.0938 98.945 25.6729 99.3216 25.1855C99.6982 24.676 99.8865 24.1112 99.8865 23.4909V22.8596L95.5003 22.7931C94.8579 22.7931 94.304 22.8707 93.8388 23.0257C93.3736 23.1586 92.986 23.3469 92.6758 23.5906C92.3657 23.8343 92.1331 24.1112 91.978 24.4213C91.8451 24.7314 91.7786 25.0416 91.7786 25.3517C91.7786 25.9055 91.9891 26.4039 92.41 26.8469C92.853 27.2678 93.4955 27.4783 94.3373 27.4783Z" />
        <path d="M59.2123 15.749C60.0098 14.3756 60.8737 13.3898 61.8042 12.7917C62.7567 12.1715 63.8644 11.8613 65.1271 11.8613C66.6556 11.8613 67.9294 12.1936 68.9484 12.8582C69.9896 13.5006 70.7871 14.3977 71.3409 15.5496C71.9612 14.5085 72.7698 13.6556 73.7666 12.9911C74.7635 12.3265 75.8379 11.9832 76.9899 11.961C79.7589 11.9167 81.7638 12.6588 83.0043 14.1873C84.267 15.6936 84.8984 17.931 84.8984 20.8993V30.1034H80.6783V20.8993C80.6783 20.1018 80.6118 19.3819 80.4789 18.7395C80.346 18.0749 80.1134 17.5101 79.7811 17.0449C79.4488 16.5575 79.0168 16.181 78.4852 15.9151C77.9535 15.6493 77.2889 15.5164 76.4914 15.5164C75.6275 15.5164 74.9297 15.6493 74.398 15.9151C73.8663 16.181 73.4454 16.5575 73.1353 17.0449C72.8251 17.5101 72.6147 18.0639 72.5039 18.7063C72.3932 19.3265 72.3378 20.0022 72.3378 20.7332V30.1034H68.1177V20.7C68.1177 19.8803 68.0401 19.1382 67.8851 18.4737C67.7522 17.8091 67.5196 17.2442 67.1873 16.7791C66.855 16.2917 66.4008 15.9151 65.8249 15.6493C65.2489 15.3835 64.5289 15.2506 63.665 15.2506C63.0004 15.2506 62.3912 15.4056 61.8374 15.7158C61.2836 16.0259 60.8073 16.4357 60.4085 16.9452C60.0319 17.4547 59.7329 18.0417 59.5113 18.7063C59.312 19.3708 59.2123 20.0575 59.2123 20.7664V30.1034L54.9922 30.0702V12.8249H59.2123V15.749Z" />
        <path d="M35.9531 6.41016H40.1732V20.0004L47.5169 12.8896L52.6674 12.8564L45.6893 19.6681L52.5012 30.0684H47.3839L42.5325 22.7583L40.1732 25.0178V30.0684H35.9531V6.41016Z" />
        <path d="M33.8141 24.9861C33.5261 25.6507 33.1606 26.3153 32.7176 26.9798C32.2967 27.6444 31.7539 28.2425 31.0893 28.7741C30.4469 29.3058 29.6716 29.7377 28.7633 30.07C27.855 30.4023 26.8028 30.5684 25.6065 30.5684C23.8786 30.5684 22.4498 30.2694 21.32 29.6713C20.1902 29.051 19.2819 28.2868 18.5952 27.3786C17.9085 26.4482 17.4211 25.4403 17.1331 24.3548C16.8673 23.2694 16.7344 22.2615 16.7344 21.3311C16.7344 20.4007 16.8673 19.3928 17.1331 18.3073C17.4211 17.2219 17.9085 16.2251 18.5952 15.3168C19.2819 14.4086 20.1902 13.6554 21.32 13.0573C22.4498 12.4371 23.8786 12.127 25.6065 12.127C26.8693 12.127 27.9547 12.2931 28.863 12.6254C29.7934 12.9576 30.5798 13.3896 31.2223 13.9213C31.8647 14.4529 32.3964 15.0732 32.8173 15.782C33.2382 16.4687 33.5815 17.1776 33.8474 17.9086L29.8599 18.839C29.6826 18.3295 29.4833 17.8754 29.2617 17.4766C29.0402 17.0558 28.7633 16.7013 28.431 16.4134C28.0987 16.1032 27.7 15.8706 27.2348 15.7156C26.7917 15.5384 26.249 15.4497 25.6065 15.4497C24.8312 15.4497 24.1445 15.6048 23.5463 15.9149C22.9704 16.2029 22.483 16.6127 22.0843 17.1444C21.6855 17.676 21.3865 18.2963 21.1871 19.0051C20.9877 19.714 20.888 20.4893 20.888 21.3311C20.888 22.1729 20.9766 22.9592 21.1538 23.6903C21.3532 24.3991 21.6523 25.0194 22.051 25.551C22.4498 26.0605 22.9371 26.4703 23.5131 26.7805C24.1112 27.0684 24.809 27.2124 25.6065 27.2124C26.2047 27.2124 26.7253 27.1238 27.1683 26.9466C27.6335 26.7694 28.0323 26.5368 28.3646 26.2488C28.719 25.9387 29.0181 25.5843 29.2617 25.1855C29.5054 24.7868 29.7159 24.377 29.8931 23.9561L33.8141 24.9861Z" />
        <path d="M9.50781 8.57182C9.50781 8.41676 9.54104 8.22847 9.6075 8.00695C9.67396 7.76328 9.7958 7.54176 9.97302 7.34239C10.1502 7.12087 10.3939 6.93258 10.7041 6.77752C11.0142 6.62245 11.4129 6.54492 11.9003 6.54492C12.3655 6.54492 12.7532 6.62245 13.0633 6.77752C13.3735 6.91043 13.6171 7.08764 13.7944 7.30916C13.9937 7.50853 14.1267 7.73005 14.1931 7.97372C14.2596 8.19524 14.2928 8.39461 14.2928 8.57182C14.2928 8.74904 14.2596 8.95948 14.1931 9.20315C14.1267 9.42467 13.9937 9.64619 13.7944 9.86771C13.6171 10.0671 13.3735 10.2443 13.0633 10.3994C12.7532 10.5323 12.3655 10.5987 11.9003 10.5987C11.4129 10.5987 11.0142 10.5212 10.7041 10.3661C10.3939 10.2111 10.1502 10.0339 9.97302 9.83448C9.7958 9.61296 9.67396 9.39144 9.6075 9.16993C9.54104 8.92625 9.50781 8.72689 9.50781 8.57182ZM9.80688 12.6256H14.027V30.037H9.80688V12.6256Z" />
        <path d="M1.46875 4.7168H5.57401V30.0697H1.46875V4.7168Z" />
      </g>
      <defs>
        <clipPath id="clip0_5213_10987">
          <rect width="105.846" height="32" fill="white" transform="translate(0.234375)" />
        </clipPath>
      </defs>
    </svg>
  )
}

/**
 * Mini Arrow
 *
 * ![Mini Arrow](https://i.imgur.com/wtRkZdE.png)
 */
export function MiniArrow({
  width = 10,
  height = 6,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 6"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Mini Arrow</title>
      <path d="M1 1L5 5L9 1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Plus
 *
 * ![Plus](https://i.imgur.com/dDNs0GA.png)
 */
export function Plus({
  width = 12,
  height = 12,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 12 12"
      className={cn(defaultFillColor, noneStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Plus</title>
      <path d="M4.88053 11.284V6.988H0.584531V4.72H4.88053V0.435999H7.14853V4.72H11.4205V6.988H7.14853V11.284H4.88053Z" />
    </svg>
  )
}

/**
 * Check
 *
 * ![Check](https://i.imgur.com/jvud05L.png)
 */
export function Check({
  width = 16,
  height = 16,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Check</title>
      <path
        d="M12 5L5.8125 11L3 8.27273"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Dump
 *
 * ![Dump](https://i.imgur.com/Z4ZfcVw.png)
 */
export function Dump({
  width = 40,
  height = 40,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 40 40"
      className={cn(defaultFillColor, noneStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Dump</title>
      <path d="M10.7471 14.9964C10.7471 14.5821 10.4113 14.2464 9.99714 14.2464C9.58292 14.2464 9.24714 14.5821 9.24714 14.9964H10.7471ZM30.7555 14.9964C30.7555 14.5821 30.4197 14.2464 30.0055 14.2464C29.5913 14.2464 29.2555 14.5821 29.2555 14.9964H30.7555ZM24.086 16.6637C24.086 16.2495 23.7502 15.9137 23.336 15.9137C22.9218 15.9137 22.586 16.2495 22.586 16.6637H24.086ZM22.586 28.3352C22.586 28.7495 22.9218 29.0852 23.336 29.0852C23.7502 29.0852 24.086 28.7495 24.086 28.3352H22.586ZM17.4166 16.6637C17.4166 16.2495 17.0808 15.9137 16.6666 15.9137C16.2524 15.9137 15.9166 16.2495 15.9166 16.6637H17.4166ZM15.9166 28.3352C15.9166 28.7495 16.2524 29.0852 16.6666 29.0852C17.0808 29.0852 17.4166 28.7495 17.4166 28.3352H15.9166ZM7.49609 9.24428C7.08188 9.24428 6.74609 9.58006 6.74609 9.99428C6.74609 10.4085 7.08188 10.7443 7.49609 10.7443V9.24428ZM32.5065 10.7443C32.9207 10.7443 33.2565 10.4085 33.2565 9.99428C33.2565 9.58006 32.9207 9.24428 32.5065 9.24428V10.7443ZM12.6203 9.7571C12.4894 10.1501 12.7017 10.5748 13.0947 10.7058C13.4876 10.8368 13.9124 10.6244 14.0434 10.2314L12.6203 9.7571ZM14.2389 7.27314L14.9504 7.51031L14.9505 7.51014L14.2389 7.27314ZM17.4036 4.99219L17.4034 5.74219H17.4036V4.99219ZM22.5991 4.99219L22.5991 5.74219L22.6 5.74219L22.5991 4.99219ZM25.767 7.27314L26.4788 7.03676L26.4786 7.03614L25.767 7.27314ZM25.959 10.2307C26.0895 10.6238 26.514 10.8366 26.9071 10.706C27.3002 10.5755 27.5131 10.151 27.3825 9.75789L25.959 10.2307ZM9.24714 14.9964V31.67H10.7471V14.9964H9.24714ZM9.24714 31.67C9.24714 33.9259 11.0759 35.7547 13.3319 35.7547V34.2547C11.9044 34.2547 10.7471 33.0975 10.7471 31.67H9.24714ZM13.3319 35.7547H26.6707V34.2547H13.3319V35.7547ZM26.6707 35.7547C28.9267 35.7547 30.7555 33.9259 30.7555 31.67H29.2555C29.2555 33.0975 28.0983 34.2547 26.6707 34.2547V35.7547ZM30.7555 31.67V14.9964H29.2555V31.67H30.7555ZM22.586 16.6637V28.3352H24.086V16.6637H22.586ZM15.9166 16.6637V28.3352H17.4166V16.6637H15.9166ZM7.49609 10.7443H32.5065V9.24428H7.49609V10.7443ZM14.0434 10.2314L14.9504 7.51031L13.5274 7.03597L12.6203 9.7571L14.0434 10.2314ZM14.9505 7.51014C15.3022 6.45417 16.2904 5.74192 17.4034 5.74219L17.4037 4.24219C15.6448 4.24177 14.0831 5.36736 13.5273 7.03614L14.9505 7.51014ZM17.4036 5.74219H22.5991V4.24219H17.4036V5.74219ZM22.6 5.74219C23.7139 5.74081 24.7035 6.45327 25.0555 7.51014L26.4786 7.03614C25.9223 5.36593 24.3585 4.24001 22.5981 4.24219L22.6 5.74219ZM25.0553 7.50953L25.959 10.2307L27.3825 9.75789L26.4788 7.03676L25.0553 7.50953Z" />
    </svg>
  )
}

/**
 * Minus
 *
 * ![Minus](https://i.imgur.com/xAlXsXq.png)
 */
export function Minus({
  width = 32,
  height = 32,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 32 32"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Minus</title>
      <circle
        cx="16.0004"
        cy="15.9984"
        r="15.0062"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.08008 15.9977H23.92"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * CheckCircleOutline
 *
 * ![CheckCircleOutline](https://i.imgur.com/ITL5k6D.png)
 */
export function CheckCircleOutline({
  width = 40,
  height = 40,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 40 40"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Check Circle</title>
      <circle
        cx="20.0004"
        cy="19.9984"
        r="15.0062"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.0723 20.5619L17.6854 24.1751L17.6621 24.1517L25.8138 16"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Paperclip
 *
 * ![Paperclip](https://i.imgur.com/gKTHD3J.png)
 */
export function Paperclip({
  width = 40,
  height = 40,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 40 40"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Paperclip</title>
      <path
        d="M27.8036 15.5321L17.1542 26.1816C16.8416 26.4943 16.4176 26.67 15.9754 26.6701H13.3309C12.4101 26.6701 11.6636 25.9236 11.6636 25.0027V22.3583C11.6637 21.9156 11.8373 21.4907 12.1471 21.1745L23.8687 9.18614C25.0783 7.94881 26.7328 7.24702 28.4631 7.23731C30.1935 7.2276 31.8557 7.91077 33.0792 9.13445L33.1992 9.2545C34.4487 10.4941 35.1493 12.1828 35.1443 13.9429C35.1393 15.7029 34.4291 17.3876 33.1725 18.6201C29.2409 22.47 23.8553 27.8289 20.7707 30.9069C19.2076 32.4651 17.0904 33.3399 14.8833 33.3395H9.99622C7.23365 33.3395 4.99414 31.1 4.99414 28.3375V23.4538C4.99414 21.2431 5.87221 19.123 7.43516 17.5596L17.7995 7.19531"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Share
 *
 * ![Share](https://i.imgur.com/RQOHTee.png)
 */
export function Share({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Share</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.23668 7.45814C5.16332 7.91785 2.08416 11.3623 2.08203 15.4615V15.9717C3.85234 13.8391 6.46541 12.5855 9.23668 12.5394V15.2297C9.23677 15.6201 9.4599 15.976 9.81117 16.1463C10.1624 16.3165 10.5801 16.271 10.8865 16.0292L17.5476 10.7695C17.7841 10.5831 17.9222 10.2986 17.9222 9.99753C17.9222 9.69642 17.7841 9.41192 17.5476 9.22554L10.8865 3.96585C10.5801 3.72404 10.1624 3.67858 9.81117 3.84881C9.4599 4.01903 9.23677 4.37501 9.23668 4.76535V7.45814Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Duplicate
 *
 * ![Duplicate](https://i.imgur.com/PkQ2gNV.png)
 */
export function Duplicate({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Duplicate</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.83203 5V11.6667C5.83203 13.0474 6.95132 14.1667 8.33203 14.1667H14.9987C16.3794 14.1667 17.4987 13.0474 17.4987 11.6667V5C17.4987 3.61929 16.3794 2.5 14.9987 2.5H8.33203C6.95132 2.5 5.83203 3.61929 5.83203 5Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.1667 14.1666V14.9999C14.1667 16.3806 13.0474 17.4999 11.6667 17.4999H5C3.61929 17.4999 2.5 16.3806 2.5 14.9999V8.33325C2.5 6.95254 3.61929 5.83325 5 5.83325H5.83333"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.6667 10.0001V6.66675"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 8.33268H13.3333"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Edit
 *
 * ![Edit](https://i.imgur.com/BH2KLPn.png)
 */
export function Edit({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Edit</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.41214 13.0157L13.0171 4.41074C13.3421 4.08574 13.8696 4.08574 14.1946 4.41074L15.5913 5.80741C15.9163 6.13241 15.9163 6.65991 15.5913 6.98491L6.98547 15.5891C6.82964 15.7457 6.61797 15.8332 6.39714 15.8332H4.16797V13.6041C4.16797 13.3832 4.25547 13.1716 4.41214 13.0157Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.457 5.96655L14.032 8.54155"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * List
 *
 * ![List](https://i.imgur.com/x3ODvNL.png)
 */
export function List({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">List</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.83464 17.5H14.5846C15.7352 17.5 16.668 16.5673 16.668 15.4167V6.97639C16.668 6.31335 16.4046 5.67747 15.9357 5.20862L13.9593 3.23223C13.4905 2.76339 12.8546 2.5 12.1916 2.5H6.2513C5.10071 2.5 4.16797 3.43274 4.16797 4.58333V15.8333C4.16797 16.7538 4.91416 17.5 5.83464 17.5Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.647 6.66676H13.75C13.0596 6.66676 12.5 6.10711 12.5 5.41676V2.51978"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.332 9.99992H10.207"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.332 13.3334H10.207"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.4987 9.89575C7.44117 9.89575 7.39453 9.94239 7.39453 9.99992C7.39453 10.0574 7.44117 10.1041 7.4987 10.1041C7.55623 10.1041 7.60286 10.0574 7.60286 9.99992C7.60286 9.94239 7.55623 9.89575 7.4987 9.89575"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.4987 13.2292C7.44117 13.2292 7.39453 13.2759 7.39453 13.3334C7.39453 13.3909 7.44117 13.4376 7.4987 13.4376C7.55623 13.4376 7.60286 13.3909 7.60286 13.3334C7.60286 13.2759 7.55623 13.2292 7.4987 13.2292"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * File
 *
 * ![File](https://i.imgur.com/GxPU3AN.png)
 */
export function File({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">File</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.66406 3.33341L7.7474 1.97925C7.90573 1.78175 8.1449 1.66675 8.39823 1.66675H11.5974C11.8507 1.66675 12.0899 1.78175 12.2482 1.97925L13.3307 3.33341V3.33341V4.16675C13.3307 4.62675 12.9574 5.00008 12.4974 5.00008H7.4974C7.0374 5.00008 6.66406 4.62675 6.66406 4.16675V3.33341V3.33341H6.66406Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66406 14.1667H8.33073"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66406 7.50016H13.3307"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66406 10.8334H9.9974"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.7945 17.5002H4.9987C4.07786 17.5002 3.33203 16.7543 3.33203 15.8335V5.00016C3.33203 4.07933 4.07786 3.3335 4.9987 3.3335H6.66536"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.332 3.3335H14.9987C15.9195 3.3335 16.6654 4.07933 16.6654 5.00016V12.1143"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.479 14.2593L14.6273 16.1109L13.5156 15.0001"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.9974 18.3334C13.1566 18.3334 11.6641 16.8409 11.6641 15.0001C11.6641 13.1592 13.1566 11.6667 14.9974 11.6667C16.8391 11.6667 18.3307 13.1592 18.3307 15.0001C18.3307 16.8409 16.8391 18.3334 14.9974 18.3334"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Inspect
 *
 * ![Inspect](https://i.imgur.com/uIDFRFy.png)
 */
export function Inspect({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Inspect</title>
      <ellipse
        cx="13.3347"
        cy="4.99805"
        rx="3.33472"
        ry="3.33472"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5022 9.16622L15.6914 7.35547"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.835 11.6674V14.1685C15.835 16.0102 14.342 17.5032 12.5003 17.5032H5.83082C3.9891 17.5032 2.49609 16.0102 2.49609 14.1685V7.49903C2.49609 5.65731 3.9891 4.16431 5.83082 4.16431H6.6645"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Settings
 *
 * ![Settings](https://i.imgur.com/V0TpOeG.png)
 */
export function Settings({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Settings</title>
      <path
        d="M11.4744 8.52694C12.288 9.34053 12.288 10.6596 11.4744 11.4732C10.6608 12.2868 9.34175 12.2868 8.52816 11.4732C7.71457 10.6596 7.71457 9.34053 8.52816 8.52694C9.34176 7.71335 10.6608 7.71335 11.4744 8.52694"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.3753 3.43342L12.8611 3.59508C13.3061 3.74342 13.6069 4.16008 13.6069 4.62925V5.32675C13.6069 5.92008 14.0803 6.40425 14.6736 6.41675L15.3719 6.43175C15.7761 6.44008 16.1428 6.67258 16.3236 7.03425L16.5528 7.49258C16.7628 7.91258 16.6803 8.41925 16.3486 8.75092L15.8553 9.24425C15.4361 9.66342 15.4286 10.3409 15.8386 10.7693L16.3219 11.2743C16.6019 11.5668 16.6969 11.9893 16.5686 12.3734L16.4069 12.8593C16.2586 13.3043 15.8419 13.6051 15.3728 13.6051H14.6753C14.0819 13.6051 13.5978 14.0784 13.5853 14.6718L13.5703 15.3701C13.5619 15.7743 13.3294 16.1409 12.9678 16.3218L12.5094 16.5509C12.0894 16.7609 11.5828 16.6784 11.2511 16.3468L10.7578 15.8534C10.3386 15.4343 9.6611 15.4268 9.23277 15.8368L8.72777 16.3201C8.43527 16.6001 8.01277 16.6951 7.6286 16.5668L7.14277 16.4051C6.69777 16.2568 6.39694 15.8401 6.39694 15.3709V14.6734C6.39694 14.0801 5.9236 13.5959 5.33027 13.5834L4.63194 13.5684C4.22777 13.5601 3.8611 13.3276 3.68027 12.9659L3.4511 12.5076C3.2411 12.0876 3.3236 11.5809 3.65527 11.2493L4.1486 10.7559C4.56777 10.3368 4.57527 9.65925 4.16527 9.23092L3.68194 8.72592C3.4011 8.43258 3.3061 8.00925 3.43444 7.62592L3.5961 7.14008C3.74444 6.69508 4.1611 6.39425 4.63027 6.39425H5.32777C5.9211 6.39425 6.40527 5.92092 6.41777 5.32758L6.43277 4.62925C6.44277 4.22508 6.67444 3.85842 7.0361 3.67758L7.49444 3.44842C7.91444 3.23842 8.4211 3.32092 8.75277 3.65258L9.2461 4.14592C9.66527 4.56508 10.3428 4.57258 10.7711 4.16258L11.2761 3.67925C11.5686 3.40008 11.9919 3.30508 12.3753 3.43342V3.43342Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Delete
 *
 * ![Delete](https://i.imgur.com/AUxvrnT.png)
 */
export function Delete({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Delete</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.7587 14H5.23867C4.54067 14 3.96067 13.4614 3.90867 12.7647L3.31067 4.66669H12.6667L12.0887 12.7614C12.0387 13.4594 11.458 14 10.7587 14V14Z"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.00002 7.33331V11.3333"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.66669 4.66665H13.3334"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.3334 4.66667L10.658 2.86533C10.4627 2.34467 9.96535 2 9.40935 2H6.59069C6.03469 2 5.53735 2.34467 5.34202 2.86533L4.66669 4.66667"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.2867 7.33331L10 11.3333"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.71332 7.33331L5.99998 11.3333"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Active
 *
 * ![Active](https://i.imgur.com/IOqvfcl.png)
 */
export function Active({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Active</title>
      <path
        d="M11.7694 8.23337C12.7452 9.2092 12.7452 10.7934 11.7694 11.7709C10.7935 12.7467 9.20938 12.7467 8.23188 11.7709C7.25604 10.795 7.25604 9.21087 8.23188 8.23337C9.20938 7.25587 10.7927 7.25587 11.7694 8.23337"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.5 10.0001C2.5 9.45091 2.62667 8.90758 2.87167 8.40675V8.40675C4.13417 5.82591 6.92417 4.16675 10 4.16675C13.0758 4.16675 15.8658 5.82591 17.1283 8.40675V8.40675C17.3733 8.90758 17.5 9.45091 17.5 10.0001C17.5 10.5492 17.3733 11.0926 17.1283 11.5934V11.5934C15.8658 14.1742 13.0758 15.8334 10 15.8334C6.92417 15.8334 4.13417 14.1742 2.87167 11.5934V11.5934C2.62667 11.0926 2.5 10.5492 2.5 10.0001Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Inactive
 *
 * ![Inactive](https://i.imgur.com/PYnGeDO.png)
 */
export function Inactive({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 18 18"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Inactive</title>
      <circle
        cx="8.99922"
        cy="8.99995"
        r="7.50312"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.03906 8.99985H12.959"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Export
 *
 * ![Export](https://i.imgur.com/FOoNmFe.png)
 */
export function Export({
  width = 24,
  height = 25,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 25"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Export</title>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17 13.5H7C4.791 13.5 3 15.291 3 17.5V17.5C3 19.709 4.791 21.5 7 21.5H17C19.209 21.5 21 19.709 21 17.5V17.5C21 15.291 19.209 13.5 17 13.5Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11 17.5H17" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M7.0355 17.4655C7.0555 17.4855 7.0555 17.5165 7.0355 17.5365C7.0155 17.5565 6.9845 17.5565 6.9645 17.5365C6.9445 17.5165 6.9445 17.4855 6.9645 17.4655C6.9845 17.4455 7.0165 17.4455 7.0355 17.4655"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 6.5L12 3.5L15 6.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 10.5V3.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Filters
 *
 * ![Filters](https://i.imgur.com/J33dElU.png)
 */
export function Filters({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Filters</title>
      <path
        d="M5 10H15M2.5 5H17.5M7.5 15H12.5"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Search
 *
 * ![Search](https://i.imgur.com/od3IkIw.png)
 */
export function Search({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Search</title>
      <path
        d="M17.5 17.5L14.5834 14.5833M16.6667 9.58333C16.6667 13.4954 13.4954 16.6667 9.58333 16.6667C5.67132 16.6667 2.5 13.4954 2.5 9.58333C2.5 5.67132 5.67132 2.5 9.58333 2.5C13.4954 2.5 16.6667 5.67132 16.6667 9.58333Z"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Modify
 *
 * ![Modify](https://i.imgur.com/8IDHuJW.png)
 */
export function Modify({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Modify</title>
      <g clipPath="url(#clip0_13501_123571)">
        <path
          d="M9.16602 3.3332H5.66602C4.26588 3.3332 3.56582 3.3332 3.03104 3.60568C2.56063 3.84536 2.17818 4.22782 1.9385 4.69822C1.66602 5.233 1.66602 5.93307 1.66602 7.3332V14.3332C1.66602 15.7333 1.66602 16.4334 1.9385 16.9682C2.17818 17.4386 2.56063 17.821 3.03104 18.0607C3.56582 18.3332 4.26588 18.3332 5.66602 18.3332H12.666C14.0661 18.3332 14.7662 18.3332 15.301 18.0607C15.7714 17.821 16.1538 17.4386 16.3935 16.9682C16.666 16.4334 16.666 15.7333 16.666 14.3332V10.8332M6.66599 13.3332H8.06145C8.4691 13.3332 8.67292 13.3332 8.86474 13.2871C9.0348 13.2463 9.19737 13.179 9.34649 13.0876C9.51468 12.9845 9.65881 12.8404 9.94706 12.5521L17.916 4.5832C18.6064 3.89284 18.6064 2.77355 17.916 2.0832C17.2257 1.39284 16.1064 1.39284 15.416 2.0832L7.44704 10.0521C7.15879 10.3404 7.01466 10.4845 6.91159 10.6527C6.82021 10.8018 6.75287 10.9644 6.71204 11.1345C6.66599 11.3263 6.66599 11.5301 6.66599 11.9378V13.3332Z"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_13501_123571">
          <rect width="20" height="20" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}

/**
 * Email
 *
 * ![Email](https://i.imgur.com/Dqv5BYF.png)
 */
export function Email({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Email</title>
      <path
        d="M2 7L10.1649 12.7154C10.8261 13.1783 11.1567 13.4097 11.5163 13.4993C11.8339 13.5785 12.1661 13.5785 12.4837 13.4993C12.8433 13.4097 13.1739 13.1783 13.8351 12.7154L22 7M6.8 20H17.2C18.8802 20 19.7202 20 20.362 19.673C20.9265 19.3854 21.3854 18.9265 21.673 18.362C22 17.7202 22 16.8802 22 15.2V8.8C22 7.11984 22 6.27976 21.673 5.63803C21.3854 5.07354 20.9265 4.6146 20.362 4.32698C19.7202 4 18.8802 4 17.2 4H6.8C5.11984 4 4.27976 4 3.63803 4.32698C3.07354 4.6146 2.6146 5.07354 2.32698 5.63803C2 6.27976 2 7.11984 2 8.8V15.2C2 16.8802 2 17.7202 2.32698 18.362C2.6146 18.9265 3.07354 19.3854 3.63803 19.673C4.27976 20 5.11984 20 6.8 20Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * WhatsApp
 *
 * ![WhatsApp](https://i.imgur.com/IA5od85.png)
 */
export function WhatsApp({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 25"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">WhatsApp</title>
      <path
        d="M9.49865 12L11.4986 14L15.9986 9.5M12.4986 20.5C17.1931 20.5 20.9986 16.6944 20.9986 12C20.9986 7.30558 17.1931 3.5 12.4986 3.5C7.80423 3.5 3.99865 7.30558 3.99865 12C3.99865 12.95 4.1545 13.8636 4.44202 14.7166C4.55022 15.0376 4.60432 15.1981 4.61408 15.3214C4.62371 15.4432 4.61643 15.5286 4.5863 15.6469C4.5558 15.7668 4.48844 15.8915 4.35374 16.1408L2.71808 19.1684C2.48477 19.6002 2.36812 19.8161 2.39423 19.9828C2.41697 20.1279 2.5024 20.2557 2.62782 20.3322C2.77183 20.4201 3.01595 20.3948 3.50419 20.3444L8.62521 19.815C8.78029 19.799 8.85783 19.791 8.92851 19.7937C8.99802 19.7963 9.04709 19.8029 9.11488 19.8185C9.1838 19.8344 9.27047 19.8678 9.4438 19.9345C10.3919 20.2998 11.4219 20.5 12.4986 20.5Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Download
 *
 * ![Download](https://imgur.com/Z0JXzK0.png)
 */
export function Download({
  width = 20,
  height = 20,
  className,
  ...props
}: SVGProps<SVGSVGElement>): JSX.Element {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      className={cn(noneFillColor, defaultStrokeColor, className)}
      role="img"
      {...props}
    >
      <title className="sr-only">Download</title>
      <mask
        id="mask0_9785_534"
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="16"
        height="16"
      >
        <path
          d="M7.99984 11.3333V2"
          stroke="#313335"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 11.3333C14 12.806 12.806 14 11.3333 14H4.66667C3.194 14 2 12.806 2 11.3333"
          stroke="#313335"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.3333 8L7.99935 11.334L4.66602 8"
          stroke="#313335"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <g mask="url(#mask0_9785_534)">
        <rect width="16" height="16" fill="#DEE0E2" />
      </g>
    </svg>
  )
}
