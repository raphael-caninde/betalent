import {
  Close,
  Content,
  Description,
  Overlay,
  Portal,
  Root,
  Title,
  Trigger,
} from '@radix-ui/react-dialog';
import type React from 'react';
import { cx } from '../lib/tailwind/tailwind-utils';
import { Button } from './button';

export function Dialog({ ...props }: React.ComponentProps<typeof Root>) {
  return <Root {...props} />;
}

export function DialogTrigger({
  className,
  variant = 'secondary',
  ...props
}: React.ComponentProps<typeof Trigger> & React.ComponentProps<typeof Button>) {
  return (
    <Trigger asChild>
      <Button
        type="button"
        variant={variant}
        className={cx(' h-13.5 px-6 py-5 ', className)}
        {...props}
      />
    </Trigger>
  );
}

export function DialogContent({
  className,
  ...props
}: React.ComponentProps<typeof Content>) {
  return (
    <Portal>
      <Overlay className="fixed inset-0 z-10 bg-neutral-1000 opacity-50 " />
      <Content
        className={cx(
          '-translate-x-1/2 -translate-y-1/2 fixed top-1/2 left-1/2 z-50 w-4/5 rounded-2xl border border-neutral-500 bg-neutral-1000 px-6 py-10 text-center shadow-2xl',
          className,
        )}
        {...props}
      />
    </Portal>
  );
}

export function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof Title>) {
  return (
    <Title
      className={cx(
        'mb-4 font-semibold text-3xl text-neutral-0 leading-10',
        className,
      )}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof Description>) {
  return (
    <Description asChild>
      <p
        className={cx(
          'mb-6 font-jakarta text-neutral-300 text-sm leading-6',
          className,
        )}
        {...props}
      />
    </Description>
  );
}

export function DialogClose({
  className,
  ...props
}: React.ComponentProps<typeof Close> & React.ComponentProps<typeof Button>) {
  return (
    <Close asChild>
      <Button
        variant="secondary"
        type="button"
        className={cx('rounded-xl px-6 ', className)}
        {...props}
      />
    </Close>
  );
}
