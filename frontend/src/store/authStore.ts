import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface TelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
  is_premium?: boolean
  photo_url?: string
  role?: string
}

interface UserPreferences {
  budget_min: number
  budget_max: number
  preferred_cuisines: string[]
  max_distance: number
  people_count: number
  dietary_restrictions: string[]
}

interface AuthState {
  user: TelegramUser | null
  webApp: any | null
  preferences: UserPreferences
  isAuthenticated: boolean
  setUser: (user: TelegramUser | null) => void
  setWebApp: (webApp: any) => void
  updatePreferences: (preferences: Partial<UserPreferences>) => void
  logout: () => void
  setIsAuthenticated: (isAuthenticated: boolean) => void
}

const defaultPreferences: UserPreferences = {
  budget_min: 500,
  budget_max: 3000,
  preferred_cuisines: [],
  max_distance: 2000,
  people_count: 2,
  dietary_restrictions: [],
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      webApp: null,
      preferences: defaultPreferences,
      isAuthenticated: false,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
        }),

      setWebApp: (webApp) =>
        set({ webApp }),

      updatePreferences: (newPreferences) =>
        set((state) => ({
          preferences: { ...state.preferences, ...newPreferences },
        })),

      setIsAuthenticated: (isAuthenticated) =>
        set({ isAuthenticated }),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          preferences: defaultPreferences,
        }),
    }),
    {
      name: 'aivin-auth',
      partialize: (state) => ({
        user: state.user,
        preferences: state.preferences,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

// Restaurant swipe store
interface SwipeState {
  currentIndex: number
  swipedRestaurants: Set<string>
  likedRestaurants: Set<string>
  passedRestaurants: Set<string>
  incrementIndex: () => void
  addSwipe: (restaurantId: string, liked: boolean) => void
  resetSwipes: () => void
}

export const useSwipeStore = create<SwipeState>((set) => ({
  currentIndex: 0,
  swipedRestaurants: new Set(),
  likedRestaurants: new Set(),
  passedRestaurants: new Set(),

  incrementIndex: () =>
    set((state) => ({
      currentIndex: state.currentIndex + 1,
    })),

  addSwipe: (restaurantId, liked) =>
    set((state) => {
      const newSwipedRestaurants = new Set(state.swipedRestaurants)
      const newLikedRestaurants = new Set(state.likedRestaurants)
      const newPassedRestaurants = new Set(state.passedRestaurants)

      newSwipedRestaurants.add(restaurantId)

      if (liked) {
        newLikedRestaurants.add(restaurantId)
      } else {
        newPassedRestaurants.add(restaurantId)
      }

      return {
        swipedRestaurants: newSwipedRestaurants,
        likedRestaurants: newLikedRestaurants,
        passedRestaurants: newPassedRestaurants,
      }
    }),

  resetSwipes: () =>
    set({
      currentIndex: 0,
      swipedRestaurants: new Set(),
      likedRestaurants: new Set(),
      passedRestaurants: new Set(),
    }),
}))

// Favorites store
interface FavoritesState {
  favorites: Set<string>
  addFavorite: (restaurantId: string) => void
  removeFavorite: (restaurantId: string) => void
  isFavorite: (restaurantId: string) => boolean
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: new Set(),

      addFavorite: (restaurantId) =>
        set((state) => ({
          favorites: new Set([...state.favorites, restaurantId]),
        })),

      removeFavorite: (restaurantId) =>
        set((state) => {
          const newFavorites = new Set(state.favorites)
          newFavorites.delete(restaurantId)
          return { favorites: newFavorites }
        }),

      isFavorite: (restaurantId) => get().favorites.has(restaurantId),
    }),
    {
      name: 'aivin-favorites',
      partialize: (state) => ({
        favorites: Array.from(state.favorites),
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.favorites = new Set(state.favorites as any)
        }
      },
    }
  )
)