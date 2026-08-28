import React from "react";
import { Button, Menu, MenuItem, Divider } from "@mui/material";
import { FileDownload as DownloadIcon, PictureAsPdf as PdfIcon, TableView as CsvIcon } from "@mui/icons-material";
import { exportToCSV, exportToPDF } from "../../utils/exporters";

const ExportButton = ({ rows = [], columns = [], filename, title = "Exported Report", subtitle, landscape = false }) => {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);

    const handleClick = (event) => setAnchorEl(event.currentTarget);
    const handleClose = () => setAnchorEl(null);

    const handleCSV = () => {
        exportToCSV({ filename, rows, columns });
        handleClose();
    };

    const handlePDF = () => {
        exportToPDF({ filename, title, subtitle, rows, columns, landscape });
        handleClose();
    };

    return (
        <>
            <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={handleClick}
                disabled={!rows.length}
            >
                Export
            </Button>
            <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                <MenuItem onClick={handleCSV} sx={{ fontSize: 14 }}>
                    <CsvIcon fontSize="small" sx={{ mr: 1 }} />
                    Export as Excel (CSV)
                </MenuItem>
                <Divider />
                <MenuItem onClick={handlePDF} sx={{ fontSize: 14 }}>
                    <PdfIcon fontSize="small" sx={{ mr: 1 }} color="error" />
                    Export as PDF
                </MenuItem>
            </Menu>
        </>
    );
};

export default ExportButton;