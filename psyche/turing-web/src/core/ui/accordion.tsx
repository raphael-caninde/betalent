import {
  Content,
  Header,
  Item,
  Root,
  Trigger,
} from '@radix-ui/react-accordion';
import { RiArrowDownWideFill } from '@remixicon/react';
import type React from 'react';
import { cx } from '../lib/tailwind/tailwind-utils';

export function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof Root>) {
  return <Root className={cx('flex flex-col gap-2', className)} {...props} />;
}

export function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof Item>) {
  return (
    <Item
      className={cx(
        'rounded-lg border-neutral-500 bg-neutral-600 p-4',
        className,
      )}
      {...props}
    />
  );
}

export function AccordionTrigger({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Trigger>) {
  return (
    <Header className="flex">
      <Trigger
        className={cx(
          'group flex w-full items-center justify-between text-left font-jakarta font-normal transition-all',
          className,
        )}
        {...props}
      >
        {children}
        <RiArrowDownWideFill
          size={20}
          className="transition-transform duration-300 group-data-[state=open]:rotate-180"
        />
      </Trigger>
    </Header>
  );
}

export function AccordionContent({
  className,
  ...props
}: React.ComponentProps<typeof Content>) {
  return (
    <Content
      className={cx(
        'overflow-hidden py-2 font-jakarta font-semibold text-neutral-200 text-sm leading-6 transition-all data-[state=closed]:animate-accordion-close data-[state=open]:animate-accordion-open',
        className,
      )}
      {...props}
    />
  );
}
