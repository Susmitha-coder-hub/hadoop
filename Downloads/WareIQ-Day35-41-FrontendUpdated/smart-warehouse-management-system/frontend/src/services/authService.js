import { wareiqApi } from './wareiqApi';

const authService = {
  login: async (credentials) => {
    return wareiqApi.login(credentials);
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
  }
};

export default authService;
