import { configureStore, combineReducers, Middleware } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from './services/baseApi';
import authReducer from './slices/authSlice';
import financialReducer from './slices/financialSlice';
import { AuthState } from '../types/auth';
import { FinancialState } from './slices/financialSlice';


export interface RootState {
  auth: AuthState;
  financial: FinancialState;
  [baseApi.reducerPath]: ReturnType<typeof baseApi.reducer>;
}

const rootReducer = combineReducers({
  auth: authReducer,
  financial: financialReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware as unknown as Middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

setupListeners(store.dispatch);

export type AppDispatch = typeof store.dispatch; 