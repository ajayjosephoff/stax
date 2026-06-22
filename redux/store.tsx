import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import { mmkvStorage } from './mmkvStorage';
import authenticationReducer from './reducers/authenticationReducer';
import notificationReducer from './reducers/notificationReducer';

const persistConfig = {
  key: 'root',
  storage: mmkvStorage,
  whitelist: ['auth'],
};

const rootReducer = combineReducers({
  auth: authenticationReducer,
  notification: notificationReducer,
  // add other reducers here
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export const persistor = persistStore(store);

// Types for hooks
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
