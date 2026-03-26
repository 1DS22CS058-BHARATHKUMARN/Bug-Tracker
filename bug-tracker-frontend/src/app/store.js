import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import bugsReducer from "../features/bugs/bugsSlice";
import projectsReducer from "../features/projects/projectsSlice";
import notificationsReducer from "../features/notifications/notificationsSlice";
import dashboardReducer from "../features/dashboard/dashboardSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    bugs: bugsReducer,
    projects: projectsReducer,
    notifications: notificationsReducer,
    dashboard: dashboardReducer,
  },
});

export default store;