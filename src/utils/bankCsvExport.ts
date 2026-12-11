import * as XLSX from "xlsx";
import { parseToDecimal } from "./util";

export interface PayoutExportItem {
  id: string;
  amount: number | string | any;
  createdAt: string | Date;
  reference?: string | null;
  remarks?: string | null;
  notes?: string | null;
  rejectReason?: string | null;
  failureReason?: string | null;
  bankAccount?: {
    bankName?: string | null;
    accountNumber?: string | null;
    ifsc?: string | null;
    accountHolder?: string | null;
    accountHolderName?: string | null;
  } | null;
  beneficiaryName?: string | null;
}

function formatDateDDMMYYYY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = String(d.getFullYear());
  return `${dd}/${mm}/${yyyy}`;
}

function formatDateDDMMYY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}${mm}${yy}`;
}

/**
 * Exports payout items in the standard Bank CMS (HDFC/Yes Bank) batch upload format as an actual Excel (.xlsx) file:
 * - Row 1 (H): Header with Date, "Tanggy Bank Customer id", "payout", "payout ac", "name", "paymeot ref aux 13"
 * - Detail Rows (D): D, R41/A, 123456789012345, Tanggy Pvt. Lt/Tanggy, ..., IFSC, AccNo, Name, ..., CBX_Date_LEI_N, DD/MM/YYYY, Amount.00, Remark
 * - Footer Row (F): F, TotalRecordCount, ...
 */
export function exportBankPayoutExcel(
  items: PayoutExportItem[],
  filenamePrefix: string = "payout-requests",
  dateLabel: string = new Date().toISOString().slice(0, 10)
): boolean {
  if (!items || items.length === 0) {
    return false;
  }

  const today = new Date();
  const todayFormatted = formatDateDDMMYYYY(today);

  // Row 1: Header (H) - 18 Columns (A through R)
  const headerRow: (string | number)[] = [
    "H",                      // Col A
    todayFormatted,           // Col B
    "Tanggy Bank Customer id", // Col C
    "",                       // Col D
    "",                       // Col E
    "",                       // Col F
    "",                       // Col G
    "payout",                 // Col H
    "payout ac",              // Col I
    "name",                   // Col J
    "",                       // Col K
    "",                       // Col L
    "",                       // Col M
    "",                       // Col N
    "paymeot ref aux 13",     // Col O
    "",                       // Col P
    "",                       // Col Q
    "",                       // Col R
  ];

  // Detail Rows (D) - 18 Columns (A through R)
  const detailRows: (string | number)[][] = items.map((r, index) => {
    const ifsc = (r.bankAccount?.ifsc || "").toUpperCase().trim();
    const isInternal = ifsc.startsWith("YESB");
    const paymentMode = isInternal ? "A" : "R41"; // Col B
    const debitAccountNo = "123456789012345"; // Col C (Account stored as text string)
    const senderName = isInternal ? "Tanggy" : "Tanggy Pvt. Lt"; // Col D

    const rawAcc = (r.bankAccount?.accountNumber || "").trim().replace(/^'+/, "");
    const beneficiaryAcc = rawAcc; // Col I (Account stored as text string)
    const beneficiaryName = (r.beneficiaryName || r.bankAccount?.accountHolder || r.bankAccount?.accountHolderName || "Beneficiary").trim(); // Col J

    const reqDate = r.createdAt ? new Date(r.createdAt) : today;
    const reqDateFormatted = formatDateDDMMYYYY(reqDate); // Col P
    const reqDateShort = formatDateDDMMYY(reqDate);

    // Col O: Payment Reference (use stored reference if available, else generate standard CBX reference)
    const ref = (r.reference && r.reference.trim())
      ? r.reference.trim()
      : `CBX_${reqDateShort}_LEI_${index + 1}`;

    const numAmount = parseToDecimal(r.amount); // Col Q
    const remark = (r.remarks || r.notes || r.rejectReason || r.failureReason || "Remark").trim(); // Col R

    return [
      "D",                // Col A
      paymentMode,        // Col B
      debitAccountNo,     // Col C
      senderName,         // Col D
      "",                 // Col E
      "",                 // Col F
      "",                 // Col G
      ifsc,               // Col H
      beneficiaryAcc,     // Col I
      beneficiaryName,    // Col J
      "",                 // Col K
      "",                 // Col L
      "",                 // Col M
      "",                 // Col N
      ref,                // Col O
      reqDateFormatted,   // Col P
      numAmount,          // Col Q
      remark,             // Col R
    ];
  });

  // Footer Row (F) - 18 Columns (A through R)
  const footerRow: (string | number)[] = [
    "F",                      // Col A
    items.length,             // Col B (Total count of detail records)
    "",                       // Col C
    "",                       // Col D
    "",                       // Col E
    "",                       // Col F
    "",                       // Col G
    "",                       // Col H
    "",                       // Col I
    "",                       // Col J
    "",                       // Col K
    "",                       // Col L
    "",                       // Col M
    "",                       // Col N
    "",                       // Col O
    "",                       // Col P
    "",                       // Col Q
    "",                       // Col R
  ];

  const allRows = [headerRow, ...detailRows, footerRow];

  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(allRows);

  // Set formatting:
  // 1. Column C (Debit Account No) & Column I (Beneficiary Account No) as Text String (@)
  // 2. Column Q (Amount) as Number with 2 decimals (0.00)
  for (let i = 0; i < items.length; i++) {
    const rowNum = i + 2; // Excel row 2 is index 0 in detailRows
    const cellC = ws[`C${rowNum}`];
    if (cellC) {
      cellC.t = "s";
      cellC.z = "@";
    }
    const cellI = ws[`I${rowNum}`];
    if (cellI) {
      cellI.t = "s";
      cellI.z = "@";
    }
    const cellQ = ws[`Q${rowNum}`];
    if (cellQ) {
      cellQ.t = "n";
      cellQ.z = "0.00";
    }
  }

  // Set column widths matching the screenshot columns A to R
  ws["!cols"] = [
    { wch: 6 },  // A (H/D/F)
    { wch: 14 }, // B (Date / Mode / Count)
    { wch: 25 }, // C (Tanggy Bank Customer id)
    { wch: 22 }, // D (Entity Name)
    { wch: 4 },  // E
    { wch: 4 },  // F
    { wch: 4 },  // G
    { wch: 15 }, // H (payout / IFSC)
    { wch: 22 }, // I (payout ac / Acc No)
    { wch: 22 }, // J (name / Beneficiary Name)
    { wch: 4 },  // K
    { wch: 4 },  // L
    { wch: 4 },  // M
    { wch: 4 },  // N
    { wch: 24 }, // O (paymeot ref aux 13 / Ref ID)
    { wch: 14 }, // P (Date)
    { wch: 12 }, // Q (Amount)
    { wch: 20 }, // R (Remark)
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Payouts");

  const fullFilename = `${filenamePrefix}-${dateLabel}.xlsx`;

  try {
    XLSX.writeFile(wb, fullFilename);
  } catch (err) {
    // Browser fallback download using Blob
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fullFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return true;
}

// Keep exportBankPayoutCSV alias for backward compatibility
export const exportBankPayoutCSV = exportBankPayoutExcel;
