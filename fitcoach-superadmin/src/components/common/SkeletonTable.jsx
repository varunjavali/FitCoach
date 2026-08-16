import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Skeleton,
  Box,
} from "@mui/material";

const SkeletonTable = ({ rows = 5, columns = 4 }) => {
  return (
    <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: "hidden", boxShadow: 2 }}>
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: "action.hover" }}>
            {Array.from({ length: columns }).map((_, i) => (
              <TableCell key={i}>
                <Skeleton variant="text" width="80%" height={24} />
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {Array.from({ length: rows }).map((_, rIndex) => (
            <TableRow key={rIndex}>
              {Array.from({ length: columns }).map((_, cIndex) => (
                <TableCell key={cIndex}>
                  <Skeleton variant="rectangular" height={20} sx={{ borderRadius: 1 }} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default SkeletonTable;
