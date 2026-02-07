import { cn } from '@/shared/lib/classnames'

export default function SpinnerV2({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: nao vou trocar o css
    <div role="status" className={cn('animate-reverse-spin', className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="89"
        height="90"
        viewBox="0 0 89 90"
        fill="none"
        {...props}
      >
        <g clip-path="url(#paint0_angular_11481_2736_clip_path)" data-figma-skip-parse="true">
          <g transform="matrix(0 0.0440505 -0.0440505 0 44.9495 44.9998)">
            <foreignObject x="-1020" y="-1020" width="2040" height="2040">
              <div
                style={{
                  background:
                    'conic-gradient(from 90deg, rgba(127, 127, 127, 1) 0deg, rgba(127, 127, 127, 1) 63.243deg, rgba(255, 255, 255, 0) 360deg)',
                  height: '100%',
                  width: '100%',
                }}
              />
            </foreignObject>
          </g>
        </g>
        <path
          d="M89 44.9998C89 69.3282 69.2779 89.0503 44.9495 89.0503C20.621 89.0503 0.898926 69.3282 0.898926 44.9998C0.898926 20.6713 20.621 0.949219 44.9495 0.949219C69.2779 0.949219 89 20.6713 89 44.9998ZM9.70903 44.9998C9.70903 64.4625 25.4867 80.2402 44.9495 80.2402C64.4122 80.2402 80.1899 64.4625 80.1899 44.9998C80.1899 25.537 64.4122 9.75933 44.9495 9.75933C25.4867 9.75933 9.70903 25.537 9.70903 44.9998Z"
          data-figma-gradient-fill="{&quot;type&quot;:&quot;GRADIENT_ANGULAR&quot;,&quot;stops&quot;:[{&quot;color&quot;:{&quot;r&quot;:0.50,&quot;g&quot;:0.50,&quot;b&quot;:0.50,&quot;a&quot;:1.0},&quot;position&quot;:0.0},{&quot;color&quot;:{&quot;r&quot;:0.50,&quot;g&quot;:0.50,&quot;b&quot;:0.50,&quot;a&quot;:1.0},&quot;position&quot;:0.17567500472068787},{&quot;color&quot;:{&quot;r&quot;:1.0,&quot;g&quot;:1.0,&quot;b&quot;:1.0,&quot;a&quot;:0.0},&quot;position&quot;:1.0}],&quot;stopsVar&quot;:[{&quot;color&quot;:{&quot;r&quot;:0.50,&quot;g&quot;:0.50,&quot;b&quot;:0.50,&quot;a&quot;:1.0},&quot;position&quot;:0.0},{&quot;color&quot;:{&quot;r&quot;:0.50,&quot;g&quot;:0.50,&quot;b&quot;:0.50,&quot;a&quot;:1.0},&quot;position&quot;:0.17567500472068787},{&quot;color&quot;:{&quot;r&quot;:1.0,&quot;g&quot;:1.0,&quot;b&quot;:1.0,&quot;a&quot;:0.0},&quot;position&quot;:1.0}],&quot;transform&quot;:{&quot;m00&quot;:5.3946351034829705e-15,&quot;m01&quot;:-88.101074218750,&quot;m02&quot;:89.0,&quot;m10&quot;:88.101074218750,&quot;m11&quot;:5.3946351034829705e-15,&quot;m12&quot;:0.949218750},&quot;opacity&quot;:1.0,&quot;blendMode&quot;:&quot;NORMAL&quot;,&quot;visible&quot;:true}"
        />
        <circle cx="44.8709" cy="84.6428" r="4.40549" fill="#808080" />
        <defs>
          <clipPath id="paint0_angular_11481_2736_clip_path">
            <path d="M89 44.9998C89 69.3282 69.2779 89.0503 44.9495 89.0503C20.621 89.0503 0.898926 69.3282 0.898926 44.9998C0.898926 20.6713 20.621 0.949219 44.9495 0.949219C69.2779 0.949219 89 20.6713 89 44.9998ZM9.70903 44.9998C9.70903 64.4625 25.4867 80.2402 44.9495 80.2402C64.4122 80.2402 80.1899 64.4625 80.1899 44.9998C80.1899 25.537 64.4122 9.75933 44.9495 9.75933C25.4867 9.75933 9.70903 25.537 9.70903 44.9998Z" />
          </clipPath>
        </defs>
      </svg>
    </div>
  )
}
