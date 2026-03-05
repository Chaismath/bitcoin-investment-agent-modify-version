import { configureStore } from '@reduxjs/toolkit';
import bitcoinReducer from './slices/bitcoinSlice';
import authReducer from './slices/authSlice';

export const store = configureStore({
  reducer: {
    bitcoin: bitcoinReducer,
    auth: authReducer,
  },
});

export default store;
