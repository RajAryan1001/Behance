import { createAsyncThunk } from '@reduxjs/toolkit'

/**
 * createAsyncThunk that keeps the API's error details. Redux only keeps `message` from a thrown
 * error, so API failures are returned with rejectWithValue as `{ message, status, fieldErrors }`.
 * `await dispatch(x()).unwrap()` therefore throws an object with those fields (forms use
 * `fieldErrors` to highlight inputs).
 */
export const apiThunk = (type, payloadCreator, options) =>
  createAsyncThunk(
    type,
    async (arg, thunkApi) => {
      try {
        return await payloadCreator(arg, thunkApi)
      } catch (e) {
        return thunkApi.rejectWithValue({ message: e?.message || 'Something went wrong', status: e?.status ?? 0, fieldErrors: e?.fieldErrors || {} })
      }
    },
    options,
  )
