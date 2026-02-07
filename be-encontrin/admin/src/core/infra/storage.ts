const keyPrefix = '@encontrin-admin/';

export const storage = {
  getItem: (key: string, options = { prefix: true }) =>
    localStorage.getItem(`${options.prefix ? keyPrefix : ''}${key}`),
  setItem: (key: string, value: string, options = { prefix: true }) =>
    localStorage.setItem(`${options.prefix ? keyPrefix : ''}${key}`, value),
  removeItem: (key: string, options = { prefix: true }) =>
    localStorage.removeItem(`${options.prefix ? keyPrefix : ''}${key}`),
};
