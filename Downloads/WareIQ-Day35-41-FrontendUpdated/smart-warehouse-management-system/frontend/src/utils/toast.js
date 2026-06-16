import toast from 'react-hot-toast';

export const showToast = {
  success: (message) => toast.success(message, {
    className: 'dark:bg-surface dark:text-text-primary border border-border shadow-lg font-medium text-sm rounded-xl px-4 py-3',
    iconTheme: {
      primary: 'var(--color-primary)',
      secondary: '#fff',
    },
  }),
  
  error: (message) => toast.error(message, {
    className: 'dark:bg-surface dark:text-text-primary border border-border shadow-lg font-medium text-sm rounded-xl px-4 py-3',
    iconTheme: {
      primary: 'var(--color-danger)',
      secondary: '#fff',
    },
  }),

  loading: (message) => toast.loading(message, {
    className: 'dark:bg-surface dark:text-text-primary border border-border shadow-lg font-medium text-sm rounded-xl px-4 py-3',
  }),

  dismiss: () => toast.dismiss(),
};

export default showToast;
