import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getDashboardStatsApi } from "../../api/dashboardApi";

export const fetchDashboardStats = createAsyncThunk("dashboard/fetchStats", async (_, thunkAPI) => {
  try {
    const res = await getDashboardStatsApi();
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue("Failed to fetch dashboard stats");
  }
});

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: {
    stats: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // ✅ Only this case changed
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
  state.loading = false;
  const data = action.payload;
  const workload = data.developerWorkload?.[0]; // ✅ get from array

  state.stats = {
    ...data,
    openBugs:       data.bugsByStatus?.open       ?? 0,
    inProgressBugs: data.bugsByStatus?.inProgress ?? 0,
    resolvedBugs:   workload?.resolvedBugs ?? data.bugsByStatus?.resolved ?? 0,
    closedBugs:     data.bugsByStatus?.closed     ?? 0,
    assignedBugs:   workload?.assignedBugs        ?? 0,  // ✅ from workload not data
  };
})

      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default dashboardSlice.reducer;