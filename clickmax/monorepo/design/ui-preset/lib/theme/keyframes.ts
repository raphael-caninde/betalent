export const keyframes = {
  overlayShow: {
    from: { opacity: '0' },
    to: { opacity: '1' },
  },
  contentShow: {
    from: {
      opacity: '0',
      transform: 'translate(-50%, -48%) scale(0.96)',
    },
    to: { opacity: '1', transform: 'translate(-50%, -50%) scale(1)' },
  },
  'caret-blink': {
    '0%,70%,100%': { opacity: '1' },
    '20%,50%': { opacity: '0' },
  },
}
