import type { PostHogConfig } from 'posthog-js';

const POSTHOG_HOST = import.meta.env.VITE_PUBLIC_POSTHOG_HOST;

export const postHogConfig: Partial<PostHogConfig> = {
  api_host: POSTHOG_HOST,
  autocapture: true,
  capture_pageview: true,
  disable_session_recording: false,
  session_recording: {
    maskAllInputs: false,
  },
};
