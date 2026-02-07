import Checkbox from '@/core/ui/checkbox';
import { Divider } from '@/core/ui/divider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/core/ui/dropdown-menu';
import { useState } from 'react';
import type { ProductivityArea } from '../model/interfaces/map';

interface HealthDropdownProps {
  title?: string;
  children: React.ReactNode;
  options: { text: string; area: string }[];
  toggleArea: (area: ProductivityArea) => void;
  activeAreas: Record<ProductivityArea, boolean>;
}

export function HealthDropdown({
  children,
  options,
  toggleArea,
  activeAreas,
}: HealthDropdownProps) {
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger>{children}</DropdownMenuTrigger>
      <DropdownMenuContent className="rounded-lg bg-neutral-850">
        <div className="flex w-full flex-col">
          {options.map((option, index) => (
            <div key={option.area}>
              <div className="flex w-full items-center gap-2 p-2">
                <Checkbox
                  id={option.area}
                  ariaLabel={option.text}
                  checked={activeAreas[option.area as ProductivityArea]}
                  onCheckedChange={() =>
                    toggleArea(option.area as ProductivityArea)
                  }
                  className="rounded-lg p-2"
                />
                <label
                  htmlFor={option.area}
                  className="cursor-pointer font-jakarta font-normal text-sm leading-[170%]"
                >
                  {option.text}
                </label>
              </div>

              {index < options.length - 1 && <Divider />}
            </div>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
