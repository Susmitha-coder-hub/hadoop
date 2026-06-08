import { useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { login as loginThunk, register as registerThunk, logout as logoutAction, clearError } from '../features/auth/authSlice';

export const useAuth = () => {
  const { user, token, role, isAuthenticated, loading, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const login = async (credentials) => {
    const result = await dispatch(loginThunk(credentials));
    if (loginThunk.rejected.match(result)) {
      return { error: result.payload || result.error?.message };
    }
    return result.payload;
  };

  const register = async (userData) => {
    const result = await dispatch(registerThunk(userData));
    if (registerThunk.rejected.match(result)) {
      return { error: result.payload || result.error?.message };
    }
    return result.payload;
  };

  const logout = () => {
    dispatch(logoutAction());
  };

  const resetError = () => {
    dispatch(clearError());
  };

  return useMemo(
    () => ({
      user,
      token,
      role,
      isAuthenticated,
      loading,
      error,
      login,
      register,
      logout,
      resetError,
    }),
    [user, token, role, isAuthenticated, loading, error]
  );
};
