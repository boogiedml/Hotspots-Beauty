import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api/baseApi";
import bookingDraftReducer, { STORAGE_KEY } from "./slices/bookingDraftSlice";

export function makeStore() {
  const store = configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      bookingDraft: bookingDraftReducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  });

  if (typeof window !== "undefined") {
    let previous = store.getState().bookingDraft;
    store.subscribe(() => {
      const next = store.getState().bookingDraft;
      if (next !== previous) {
        previous = next;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {}
      }
    });
  }

  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
