import { Skeleton, TableRow, TableCell } from "@mui/material";

const TableSkeleton = ({ rows = 5, cols = 5 }) => (
    <>
        {Array.from({ length: rows }, (_, i) => (
            <TableRow key={i}>
                {Array.from({ length: cols }, (_, j) => (
                    <TableCell key={j} sx={{ py: 2 }}>
                        <Skeleton
                            variant="text"
                            width={j === 0 ? "70%" : "90%"}
                            height={20}
                            animation="wave"
                        />
                    </TableCell>
                ))}
            </TableRow>
        ))}
    </>
);

export default TableSkeleton;