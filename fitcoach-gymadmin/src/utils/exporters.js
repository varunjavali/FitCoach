import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import dayjs from "dayjs";

// =====================================================
// CSV Export (opens in Excel)
// =====================================================

export const exportToCSV = ({ filename = "export", rows = [], columns = [] }) => {
    if (!rows.length || !columns.length) return;

    const header = columns.map((c) => `"${String(c.label).replace(/"/g, '""')}"`).join(",");

    const body = rows
        .map((row) =>
            columns
                .map((col) => {
                    let value = col.accessor ? col.accessor(row) : row[col.key];
                    if (value === null || value === undefined) value = "";
                    return `"${String(value).replace(/"/g, '""')}"`;
                })
                .join(",")
        )
        .join("\n");

    const csv = `${header}\n${body}`;
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}-${dayjs().format("YYYYMMDD-HHmm")}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

// =====================================================
// PDF Export
// =====================================================

export const exportToPDF = ({
    title = "Report",
    subtitle = "",
    filename = "export",
    rows = [],
    columns = [],
    landscape = false,
}) => {
    if (!rows.length || !columns.length) return;

    const doc = new jsPDF({ orientation: landscape ? "landscape" : "portrait" });

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(title, 14, 18);

    if (subtitle) {
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100);
        doc.text(subtitle, 14, 25);
        doc.setTextColor(0);
    }

    autoTable(doc, {
        startY: subtitle ? 32 : 26,
        head: [columns.map((c) => c.label)],
        body: rows.map((row) =>
            columns.map((col) => {
                let value = col.accessor ? col.accessor(row) : row[col.key];
                if (value === null || value === undefined) value = "";
                return String(value);
            })
        ),
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [245, 247, 250] },
    });

    doc.save(`${filename}-${dayjs().format("YYYYMMDD-HHmm")}.pdf`);
};

// =====================================================
// Receipt / Invoice Print Helper
// =====================================================

export const printReceipt = (data) => {
    const w = window.open("", "_blank", "width=400,height=600");
    if (!w) return;

    w.document.write(`
        <html>
        <head><title>${data.title || "Receipt"}</title>
        <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            h2 { margin: 0 0 4px; }
            .muted { color: #666; font-size: 12px; margin: 2px 0; }
            .line { border-top: 1px dashed #ccc; margin: 16px 0; }
            table { width: 100%; border-collapse: collapse; font-size: 14px; }
            td { padding: 6px 0; }
            .right { text-align: right; }
            .total { font-size: 18px; font-weight: bold; }
            .footer { margin-top: 24px; text-align: center; color: #666; font-size: 12px; }
        </style>
        </head>
        <body>
            <h2>${data.header || "FitCoach Gym"}</h2>
            <p class="muted">${data.subheader || ""}</p>
            <div class="line"></div>
            ${data.items.map((r) => `<table><tr><td>${r[0]}</td><td class="right">${r[1]}</td></tr></table>`).join("")}
            <div class="line"></div>
            <table>
                <tr><td class="total">Total</td><td class="right total">${data.total}</td></tr>
            </table>
            <div class="footer">${data.footer || "Thank you!"}</div>
        </body>
        </html>
    `);

    w.document.close();
    w.focus();
    w.print();
    w.close();
};