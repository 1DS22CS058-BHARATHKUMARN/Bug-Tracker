import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getProjectsApi } from "../../api/projectsApi";

export const fetchProjects = createAsyncThunk("projects/fetchAll", async (params, thunkAPI) => {
  try {
    const res = await getProjectsApi(params);
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue("Failed to fetch projects");
  }
});

const projectsSlice = createSlice({
  name: "projects",
  initialState: {
    projects: [],
    totalCount: 0,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload.items || action.payload;
        state.totalCount = action.payload.totalCount || 0;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default projectsSlice.reducer;