import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { wareiqApi } from '../../services/wareiqApi';

const initialState = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  refresh: localStorage.getItem('refresh') || null,
  role: localStorage.getItem('role') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  error: null,
};

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const response = await wareiqApi.login(credentials);
    const token = response.token ?? response.access;
    const refresh = response.refresh;
    const role = response.role ?? response.user?.role ?? null;

    if (!token) {
      throw new Error('Authentication response is missing an access token.');
    }

    localStorage.setItem('token', token);
    localStorage.setItem('refresh', refresh);
    localStorage.setItem('user', JSON.stringify(response.user));
    if (role) {
      localStorage.setItem('role', role);
    }

    return { ...response, token, role };
  } catch (error) {
    return rejectWithValue(error.response?.data?.detail || error.response?.data?.message || error.message || 'Login failed');
  }
});

export const register = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const response = await wareiqApi.register(userData);
    const token = response.token ?? response.access;
    const refresh = response.refresh;
    const role = response.role ?? response.user?.role ?? null;

    if (!token) {
      throw new Error('Authentication response is missing an access token.');
    }

    localStorage.setItem('token', token);
    localStorage.setItem('refresh', refresh);
    localStorage.setItem('user', JSON.stringify(response.user));
    if (role) {
      localStorage.setItem('role', role);
    }

    return { ...response, token, role };
  } catch (error) {
    return rejectWithValue(error.response?.data?.detail || error.response?.data?.message || error.message || 'Registration failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refresh = null;
      state.role = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('refresh');
      localStorage.removeItem('user');
      localStorage.removeItem('role');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refresh = action.payload.refresh;
        state.role = action.payload.role;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refresh = action.payload.refresh;
        state.role = action.payload.role;
        state.isAuthenticated = true;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
