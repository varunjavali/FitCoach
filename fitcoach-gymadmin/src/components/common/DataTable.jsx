import React from "react";
import {
    Card,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TablePagination,
    Box,
} from "@mui/material";
import TableSkeleton from "./TableSkeleton";
import EmptyState from "./EmptyState";

const DataTable = ({
    columns = [],
    rows = [],
    loading = false,
    emptyTitle = "No data found",
    emptyDescription,
    emptyActionText,
    onEmptyAction,
    emptyIcon,
    page = 0,
    rowsPerPage = 10,
    total = 0,
    onPageChange,
    onRowsPerPageChange,
    toolbar,
    keyField = "_id",
}) => (
    <Card>
        {toolbar}
        <Box sx={{ overflowX: "auto" }}>
            <Table size="small">
                <TableHead>
                    <TableRow>
                        {columns.map((col) => (
                            <TableCell
                                key={col.key}
                                align={col.align || "left"}
                                sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
                            >
                                {col.label}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {loading ? (
                        <TableSkeleton rows={5} cols={columns.length} />
                    ) : rows.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} sx={{ border: 0 }}>
                                <EmptyState
                                    title={emptyTitle}
                                    description={emptyDescription}
                                    actionText={emptyActionText}
                                    onAction={onEmptyAction}
                                    icon={emptyIcon}
                                />
                            </TableCell>
                        </TableRow>
                    ) : (
                        rows.map((row) => (
                            <TableRow key={row[keyField] || row.id} hover>
                                {columns.map((col) => (
                                    <TableCell
                                        key={col.key}
                                        align={col.align || "left"}
                                        sx={{ whiteSpace: col.nowrap ? "nowrap" : undefined }}
                                    >
                                        {col.render ? col.render(row) : row[col.key]}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </Box>
        {!loading && rows.length > 0 && total > rowsPerPage && (
            <TablePagination
                component="div"
                count={total}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={onPageChange}
                onRowsPerPageChange={onRowsPerPageChange}
                rowsPerPageOptions={[10, 20, 50, 100]}
            />
        )}
    </Card>
);

export default DataTable;