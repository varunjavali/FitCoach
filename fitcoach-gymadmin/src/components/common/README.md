# Common Components & Hooks

This directory contains reusable UI components and custom hooks for data fetching, state management, and common patterns across the FitCoach GymAdmin application.

## Components

### UI State Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **EmptyState** | Consistent empty state displays | Custom icons, actions, sizes, variants |
| **ErrorState** | Error display with retry support | Multiple variants, error boundaries integration |
| **LoadingState** | Loading spinners & skeletons | Spinner, skeleton, card variants; fullscreen/overlay |
| **OfflineState** | Offline detection & recovery | Network banner, retry, auto-reconnect |
| **NoSearchResults** | Empty search/filter results | Clear search, reset filters, inline search field |
| **SessionExpired** | Session expiry handling | Auto-redirect, preserve destination, expiring banner |
| **SuccessMessage** | Success feedback | Inline, snackbar, toast variants; hook for programmatic use |

### Form & Input Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **FormFieldError** | Field-level error display | Text, alert, inline variants; expandable details |
| **ButtonLoading** | Buttons with loading states | Prevents double-click, submit/action variants |

### Data Display Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **DataTable** | Feature-rich data table | Sorting, pagination, selection, expandable rows |
| **SearchToolbar** | Search & filter toolbar | Debounced search, multiple filters, export |
| **StatCard** | Metric display cards | Trends, icons, loading states, actions |
| **ExportButton** | Data export dropdown | CSV, Excel, PDF with loading state |
| **PageHeader** | Consistent page headers | Title, breadcrumbs, actions, tabs |
| **TableSkeleton** | Table loading skeletons | Configurable rows/columns |

### Status & Feedback Components

| Component | Description | Key Features |
|-----------|-------------|--------------|
| **StatusChip** | Consistent status badges | Predefined statuses, clickable, removable |
| **ConfirmDialog** | Confirmation dialogs | Async actions, loading state, variants |

---

## Hooks

### Core API Hooks (`useApi.js`)

| Hook | Purpose | Returns |
|------|---------|---------|
| `useApiCall` | Base mutation with toast/error handling | `mutate`, `mutateAsync`, `isLoading`, `isError`, `isSuccess`, `data`, `error` |
| `useApiQuery` | Simple GET query | Same as `useQuery` + `invalidate`, `setData` |
| `usePaginatedQuery` | Paginated list query | `useApiQuery` + pagination helpers |
| `useCreateMutation` | Create with optimistic add | `mutate`, `isLoading`, etc. |
| `useUpdateMutation` | Update with optimistic update | `mutate`, `isLoading`, etc. |
| `useDeleteMutation` | Delete with optimistic remove | `mutate`, `isLoading`, etc. |
| `useBatchMutation` | Batch operations | `mutate`, `isLoading`, etc. |

### Entity-Specific Hooks

#### Members (`useMembers.js`)
```javascript
// List with search/pagination
const { data, isLoading, searchParams, updateSearch, setPage, setSort, clearFilters } = useMemberSearch();

// Single member
const { data: member } = useMember(id);

// Mutations
const createMember = useCreateMember();
const updateMember = useUpdateMember();
const deleteMember = useDeleteMember();

// Bulk actions
const { bulkDelete, bulkActivate, bulkDeactivate } = useBulkMemberActions();

// Import/Export
const { importMember, exportMembers } = useMemberImportExport();
```

#### Memberships (`useMemberships.js`)
```javascript
const { data, searchParams, updateSearch, ... } = useMembershipSearch();
const { data: membership } = useMembership(id);
const { data: memberMemberships } = useMemberMemberships(memberId);

const createMembership = useCreateMembership();
const updateMembership = useUpdateMembership();
const deleteMembership = useDeleteMembership();

// Special actions
const { renew, freeze, unfreeze, cancel } = useMembershipActions();
```

#### Payments (`usePayments.js`)
```javascript
const { data, searchParams, updateSearch, ... } = usePaymentSearch();
const { data: payment } = usePayment(id);
const { data: memberPayments } = useMemberPayments(memberId);

const createPayment = useCreatePayment();
const updatePayment = useUpdatePayment();
const deletePayment = useDeletePayment();
const refundPayment = useRefundPayment();
```

---

## Query Client & Keys (`queryClient.js`)

### Configuration
- **staleTime**: 5 minutes
- **gcTime**: 10 minutes
- **retry**: 2 (queries), 1 (mutations)
- **refetchOnWindowFocus**: false
- **refetchOnReconnect**: true

### Query Key Factory
```javascript
import { queryKeys } from '../services/queryClient';

// Examples
queryKeys.members({ page: 1, limit: 20, search: 'john' });
queryKeys.member('123');
queryKeys.memberships({ status: 'active' });
queryKeys.memberMemberships('member-123');
queryKeys.payments({ dateFrom: '2024-01-01', dateTo: '2024-12-31' });
queryKeys.dashboardStats();
queryKeys.revenueChart(2024);
```

### Optimistic Update Helpers
```javascript
import { optimisticUpdate } from '../services/queryClient';

optimisticUpdate.addToList(queryClient, queryKey, newItem);
optimisticUpdate.removeFromList(queryClient, queryKey, itemId);
optimisticUpdate.updateInList(queryClient, queryKey, updatedItem);
optimisticUpdate.updateItem(queryClient, queryKey, updatedItem);
```

---

## Network Status (`NetworkStatusContext.jsx`)

### Hook
```javascript
import { useNetworkStatus } from '../context/NetworkStatusContext';

const { isOnline, isSlow, wasOffline, retryCount } = useNetworkStatus();
```

### Components
- `OfflineState` - Full page offline display
- `NetworkStatusBanner` - Top banner for offline/slow states

---

## Usage Examples

### Basic Page with Data Table
```jsx
import { useMembers, useCreateMember, useDeleteMember } from '../hooks';
import { DataTable, SearchToolbar, EmptyState, LoadingState, StatCard, ButtonLoading } from '../components/common';

const MembersPage = () => {
  const { data, isLoading, searchParams, updateSearch, setPage, setSort, clearFilters } = useMemberSearch();
  const createMember = useCreateMember({ invalidateKeys: [queryKeys.members()] });
  const deleteMember = useDeleteMember({ invalidateKeys: [queryKeys.members()] });

  const columns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'email', headerName: 'Email', width: 250 },
    { field: 'status', headerName: 'Status', renderCell: (row) => <StatusChip status={row.status} /> },
    { field: 'actions', headerName: 'Actions', renderCell: (row) => (
      <IconButton onClick={() => deleteMember.mutate(row._id)}>
        <DeleteIcon />
      </IconButton>
    )},
  ];

  if (isLoading) return <LoadingState variant="skeleton" />;

  return (
    <Box>
      <PageHeader 
        title="Members" 
        subtitle={`${data?.total || 0} members`}
        actions={<ButtonLoading onClick={handleCreate} startIcon={<AddIcon />}>Add Member</ButtonLoading>}
      />
      <SearchToolbar
        searchValue={searchParams.search}
        onSearchChange={(v) => updateSearch({ search: v })}
        filters={[
          { name: 'status', label: 'Status', options: statusOptions, value: searchParams.status, onChange: (v) => updateSearch({ status: v }) }
        ]}
        onClearFilters={clearFilters}
      />
      <DataTable
        rows={data?.data || []}
        columns={columns}
        pagination={{
          page: searchParams.page,
          rowsPerPage: searchParams.limit,
          rowCount: data?.total || 0,
          onPageChange: (_, page) => setPage(page + 1),
          onRowsPerPageChange: (e) => updateSearch({ limit: e.target.value })
        }}
        sorting={{
          sortModel: [{ field: searchParams.sortBy, sort: searchParams.sortOrder }],
          onSortModelChange: (model) => setSort(model[0]?.field, model[0]?.sort)
        }}
        loading={createMember.isLoading || deleteMember.isLoading}
        emptyState={<EmptyState icon={<PeopleIcon />} title="No members found" action={{ label: 'Add Member', onClick: handleCreate }} />}
      />
    </Box>
  );
};
```

### Form with Validation
```jsx
import { useCreateMember } from '../hooks';
import { FormFieldError, ButtonLoading } from '../components/common';

const MemberForm = ({ onClose }) => {
  const createMember = useCreateMember({ 
    onSuccess: () => onClose(),
    successMessage: (data) => `Member ${data.name} created!`
  });

  const handleSubmit = (formData) => {
    createMember.mutate(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        label="Name"
        name="name"
        error={!!errors.name}
        helperText={errors.name}
      />
      <FormFieldError error={errors.name} />
      
      <ButtonLoading
        type="submit"
        loading={createMember.isLoading}
        loadingText="Creating..."
        startIcon={<AddIcon />}
      >
        Create Member
      </ButtonLoading>
    </form>
  );
};
```

---

## Best Practices

1. **Always use entity-specific hooks** - They handle query keys, optimistic updates, and invalidation automatically
2. **Use `useMemberSearch`/`usePaymentSearch`** for list pages - They handle search, pagination, sorting state
3. **Provide `successMessage`** to mutations for automatic toast notifications
4. **Use `invalidateKeys`** when mutation affects multiple query keys
5. **Wrap forms with `ButtonLoading`** to prevent double submissions
6. **Use `FormFieldError`** for consistent validation error display
7. **Check `isLoading`/`isError`** from queries to show appropriate UI states
8. **Use `optimisticUpdate` helpers** for manual cache updates when needed

---

## Adding New Entity Hooks

1. Create `use[Entity].js` following the pattern in `useMembers.js`
2. Add API functions for CRUD operations
3. Export hooks: `use[Entity]`, `use[Entity]Search`, `useCreate[Entity]`, `useUpdate[Entity]`, `useDelete[Entity]`
4. Add to `hooks/index.js` exports
5. Add query keys to `queryClient.js` if needed