import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getBugsApi } from "../../api/bugsApi";

export const fetchBugs = createAsyncThunk("bugs/fetchAll", async (params, thunkAPI) => {
  try {
    const res = await getBugsApi(params);
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue("Failed to fetch bugs");
  }
});

const bugsSlice = createSlice({
  name: "bugs",
  initialState: {
    bugs: [],
    totalCount: 0,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBugs.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBugs.fulfilled, (state, action) => {
        state.loading = false;
        state.bugs = action.payload.items || action.payload;
        state.totalCount = action.payload.totalCount || 0;
      })
      .addCase(fetchBugs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default bugsSlice.reducer;