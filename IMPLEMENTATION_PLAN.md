# FitCoach UI State Management System - Implementation Plan

## Current State Analysis

The codebase already has some good foundations:
- `EmptyState` component - basic empty state with icon, title, description, action
- `TableSkeleton` - skeleton loader for tables
- `ErrorBoundary` - React class-based error boundary
- `ConfirmDialog` - confirmation dialogs
- `DataTable` - integrates loading, empty, and data states
- `PermissionGuard` - route-level permission handling
- React Query (TanStack Query) in Super Admin for data fetching
- Axios interceptors for auth handling (401 → redirect to login)

## Gaps to Address

### 1. Missing Core State Components
- [ ] `LoadingState` / `PageSkeleton` - full page skeleton loaders
- [ ] `ErrorState` - standardized error display with retry
- [ ] `OfflineState` - no internet detection UI
- [ ] `SlowNetworkState` - slow connection indicator
- [ ] `NoSearchResults` - differentiated from empty state
- [ ] `SessionExpired` - session expiry handling with redirect
- [ ] `FormFieldError` - inline validation errors
- [ ] `SuccessToast` / `SuccessMessage` - consistent success feedback
- [ ] `ButtonLoadingState` - prevent duplicate submissions

### 2. Network Layer Enhancements
- [ ] Centralized API error handling (401, 403, 404, 422, 429, 500, network errors)
- [ ] Automatic retry with exponential backoff for safe requests
- [ ] Online/offline detection with event listeners
- [ ] Slow network detection (configurable timeout)
- [ ] Request deduplication

### 3. Data Fetching Abstraction
- [ ] Custom hooks for all entity types (useMembers, useWorkouts, useDiets, etc.)
- [ ] Consistent loading, error, empty, retry states
- [ ] Pagination, search, filter state management
- [ ] Optimistic updates for mutations

### 4. Form Handling
- [ ] Centralized validation schema (Zod or Yup)
- [ ] Inline validation with debounce
- [ ] Submit loading state with duplicate prevention
- [ ] Server error mapping to field errors

### 5. Role-Specific Implementation
- [ ] Super Admin: Apply to all SaaS pages
- [ ] Gym Admin: Apply to all management pages
- [ ] Trainer: Apply to trainer-specific pages
- [ ] Client (Mobile): Apply to all client screens

## Implementation Priority

### Phase 1: Core Infrastructure (Week 1)
1. Enhanced API client with comprehensive error handling
2. Network status context (online/offline/slow)
3. Core state components (ErrorState, LoadingState, OfflineState, SlowNetworkState, NoSearchResults, SessionExpired)
4. Custom data fetching hooks with React Query
5. Form validation utilities

### Phase 2: Gym Admin Pages (Week 2)
1. MembersPage - Already has good structure, enhance with new components
2. All other Gym Admin pages (Branches, Trainers, Payments, Attendance, Workouts, Diets, Inventory, Suppliers, Expenses, Reports, Settings, Roles, Memberships, Progress, Food, Branches, Employees, Suppliers)
3. Dashboard with skeleton loaders

### Phase 3: Super Admin Pages (Week 3)
1. All Super Admin pages (Gyms, Branches, Subscriptions, Reports, Audit Logs, Licenses, Cloud, Support, Settings, Dashboard, Notifications, Revenue)

### Phase 4: Mobile App (Week 4)
1. Client screens (Dashboard, Workouts, Diets, Progress, Chat, Profile)
2. Trainer screens (if separate)
3. Login/Auth flow with proper states

### Phase 5: Testing & Polish (Week 5)
1. Cross-browser testing
2. Accessibility review
3. Performance optimization
4. Documentation

## File Structure for New Components

```
fitcoach-gymadmin/src/
├── components/
│   ├── common/
│   │   ├── ErrorState.jsx          # NEW - Standardized error display
│   │   ├── LoadingState.jsx        # NEW - Full page/card loading
│   │   ├── PageSkeleton.jsx        # NEW - Page-level skeleton
│   │   ├── OfflineState.jsx        # NEW - No internet UI
│   │   ├── SlowNetworkState.jsx    # NEW - Slow connection UI
│   │   ├── NoSearchResults.jsx     # NEW - Search-specific empty
│   │   ├── SessionExpired.jsx      # NEW - Session expiry handling
│   │   ├── SuccessMessage.jsx      # NEW - Success feedback
│   │   ├── FormFieldError.jsx      # NEW - Inline field errors
│   │   ├── ButtonLoading.jsx       # NEW - Button with loading state
│   │   └── index.js                # NEW - Barrel exports
│   └── layout/
│       └── NetworkStatusProvider.jsx  # NEW - Online/offline/slow context
├── hooks/
│   ├── useApi.js                   # NEW - Enhanced API with retry/error handling
│   ├── useNetworkStatus.js         # NEW - Online/offline/slow detection
│   ├── useMembers.js               # NEW - Members data hook
│   ├── useBranches.js              # NEW - Branches data hook
│   ├── useTrainers.js              # NEW - Trainers data hook
│   ├── useWorkouts.js              # NEW - Workouts data hook
│   ├── useDiets.js                 # NEW - Diets data hook
│   ├── usePayments.js              # NEW - Payments data hook
│   ├── useAttendance.js            # NEW - Attendance data hook
│   ├── useInventory.js             # NEW - Inventory data hook
│   ├── useSuppliers.js             # NEW - Suppliers data hook
│   ├── useExpenses.js              # NEW - Expenses data hook
│   ├── useReports.js               # NEW - Reports data hook
│   ├── useRoles.js                 # NEW - Roles data hook
│   ├── useMemberships.js           # NEW - Memberships data hook
│   ├── useForm.js                  # NEW - Form handling with validation
│   └── index.js                    # NEW - Barrel exports
├── services/
│   ├── api.js                      # ENHANCED - Better error handling
│   ├── gymAdminService.js          # ENHANCED - Use new API
│   └── queryClient.js              # NEW - React Query configuration
├── utils/
│   ├── validation.js               # NEW - Zod schemas
│   ├── errorHandling.js            # NEW - Error classification
│   └── network.js                  # NEW - Network utilities
└── context/
    └── NetworkStatusContext.jsx    # NEW - Network status provider
```

## Similar Structure for fitcoach-superadmin and mobile