import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NotificationState {
  hasUnread: boolean; // 👈 whether there's an unread notification
  notifications: any[]; // optional - store actual data
}

const initialState: NotificationState = {
  hasUnread: false,
  notifications: [],
};

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setNotifications: (state, action: PayloadAction<any[]>) => {
      state.notifications = action.payload;
      state.hasUnread = action.payload.some(n => !n.read); // 👈 auto flag unread
    },
    addNotification: (state, action: PayloadAction<any>) => {
      state.notifications.unshift(action.payload);
      state.hasUnread = true;
    },
    markAllRead: state => {
      state.notifications = state.notifications.map(n => ({ ...n, read: true }));
      state.hasUnread = false;
    },
    setHasUnread: (state, action: PayloadAction<boolean>) => {
      state.hasUnread = action.payload;
    },
    clearNotifications: state => {
      state.notifications = [];
      state.hasUnread = false;
    },
  },
});

export const { setNotifications, addNotification, markAllRead, setHasUnread, clearNotifications } =
  notificationSlice.actions;

export default notificationSlice.reducer;
