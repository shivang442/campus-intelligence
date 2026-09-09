import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import notificationService from '../services/notificationService';

export const fetchUnreadCount = createAsyncThunk('notifications/fetchUnread', async () => {
  return await notificationService.getUnreadCount();
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    unreadCount: 0,
    list: [],
    loading: false,
  },
  reducers: {
    decrementUnread: (state) => {
      state.unreadCount = Math.max(0, state.unreadCount - 1);
    },
    resetUnread: (state) => {
      state.unreadCount = 0;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchUnreadCount.fulfilled, (state, action) => {
      state.unreadCount = action.payload;
    });
  }
});

export const { decrementUnread, resetUnread } = notificationSlice.actions;
export default notificationSlice.reducer;
