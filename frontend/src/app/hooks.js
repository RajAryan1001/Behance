import { useDispatch, useSelector, useStore } from 'react-redux'

/**
 * App-wide Redux hooks. Components import these instead of the raw react-redux hooks so the
 * store's types can be attached in one place (`.withTypes<RootState>()` once the app moves to TS).
 */
export const useAppDispatch = useDispatch.withTypes()
export const useAppSelector = useSelector.withTypes()
export const useAppStore = useStore.withTypes()
