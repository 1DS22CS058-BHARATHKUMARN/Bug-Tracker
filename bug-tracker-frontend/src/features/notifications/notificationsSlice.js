import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getNotificationsApi, getUnreadCountApi, markAsReadApi, markAllAsReadApi } from "../../api/notificationsApi";

export const fetchNotifications = createAsyncThunk("notifications/fetchAll", async (_, thunkAPI) => {
  try {
    const res = await getNotificationsApi();
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue("Failed to fetch notifications");
  }
});

export const fetchUnreadCount = createAsyncThunk("notifications/unreadCount", async (_, thunkAPI) => {
  try {
    const res = await getUnreadCountApi();
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue("Failed to fetch unread count");
  }
});

export const markNotificationRead = createAsyncThunk("notifications/markRead", async (id, thunkAPI) => {
  try {
    await markAsReadApi(id);
    return id;
  } catch (err) {
    return thunkAPI.rejectWithValue("Failed to mark as read");
  }
});

export const markAllNotificationsRead = createAsyncThunk("notifications/markAllRead", async (_, thunkAPI) => {
  try {
    await markAllAsReadApi();
  } catch (err) {
    return thunkAPI.rejectWithValue("Failed to mark all as read");
  }
});

const notificationsSlice = createSlice({
  name: "notifications",
  initialState: {
    notifications: [],
    unreadCount: 0,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.notifications = action.payload;
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const n = state.notifications.find((n) => n.id === action.payload);
        if (n) n.isRead = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.notifications.forEach((n) => (n.isRead = true));
        state.unreadCount = 0;
      });
  },
});

export default notificationsSlice.reducer;