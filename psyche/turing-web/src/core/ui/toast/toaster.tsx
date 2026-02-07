import { Toast, ToastProvider, ToastViewport } from '.';
import { useToast } from './use-toaster';

const Toaster = () => {
  const { toasts } = useToast();
  return (
    <ToastProvider swipeDirection="right">
      {toasts.map(({ id, ...props }) => {
        return <Toast key={id} {...props} />;
      })}
      <ToastViewport />
    </ToastProvider>
  );
};

export { Toaster };
