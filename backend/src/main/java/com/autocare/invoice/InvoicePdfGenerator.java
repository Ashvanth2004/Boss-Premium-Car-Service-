package com.autocare.invoice;

import com.autocare.invoice.dto.InvoiceLineItemResponse;
import com.autocare.invoice.dto.InvoiceResponse;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * Generates a valid, standards-compliant PDF 1.4 invoice document without external runtime dependencies.
 */
public final class InvoicePdfGenerator {

    private InvoicePdfGenerator() {
    }

    public static byte[] generate(InvoiceResponse invoice) {
        List<String> lines = new ArrayList<>();
        lines.add("AUTOCARE VEHICLE SERVICE CENTER - TAX INVOICE");
        lines.add("==================================================================");
        lines.add("Invoice No      : " + safe(invoice.invoiceNumber()));
        lines.add("Booking Ref     : " + safe(invoice.bookingReference()));
        lines.add("Issued At (UTC) : " + safe(String.valueOf(invoice.issuedAt())));
        lines.add("Payment Status  : " + safe(String.valueOf(invoice.paymentStatus())));
        lines.add("------------------------------------------------------------------");
        lines.add("Vehicle Number  : " + safe(invoice.vehicleNumber()));
        lines.add("Vehicle Details : " + safe(invoice.vehicleBrandModel()) + " (" + invoice.vehicleType() + ")");
        if (invoice.customerContact() != null) {
            lines.add("Customer Contact: " + safe(invoice.customerContact()));
        }
        lines.add("------------------------------------------------------------------");
        lines.add("SERVICES PERFORMED:");
        for (InvoiceLineItemResponse item : invoice.lineItems()) {
            lines.add(String.format("  - %-42s INR %10s", truncate(item.serviceName(), 42), item.unitPrice()));
        }
        lines.add("------------------------------------------------------------------");
        lines.add(String.format("Services Subtotal   : INR %10s", invoice.servicesSubtotal()));
        lines.add(String.format("Labour Charges      : INR %10s", invoice.labourCharges()));
        lines.add(String.format("Spare Parts Charges : INR %10s", invoice.partsCharges()));
        lines.add(String.format("Additional Charges  : INR %10s", invoice.additionalCharges()));
        lines.add(String.format("Gross Subtotal      : INR %10s", invoice.subtotal()));
        lines.add(String.format("Discount            : -INR %9s", invoice.discountAmount()));
        lines.add(String.format("Tax (%s%%)          : INR %10s", invoice.taxRate(), invoice.taxAmount()));
        lines.add("==================================================================");
        lines.add(String.format("TOTAL PAYABLE       : INR %10s", invoice.totalAmount()));
        lines.add(String.format("PAID AMOUNT         : INR %10s", invoice.paidAmount()));
        lines.add(String.format("BALANCE DUE         : INR %10s", invoice.balanceDue()));
        if (invoice.notes() != null && !invoice.notes().isBlank()) {
            lines.add("------------------------------------------------------------------");
            lines.add("Notes: " + safe(invoice.notes()));
        }
        lines.add("==================================================================");
        lines.add("Thank you for choosing AutoCare Service Management!");

        return buildSinglePagePdf(lines);
    }

    private static byte[] buildSinglePagePdf(List<String> lines) {
        StringBuilder stream = new StringBuilder();
        stream.append("BT\n/F1 10 Tf\n50 770 Td\n14 TL\n");
        for (int i = 0; i < lines.size(); i++) {
            String escaped = escapePdfText(lines.get(i));
            if (i == 0) {
                stream.append("(").append(escaped).append(") Tj\n");
            } else {
                stream.append("T* (").append(escaped).append(") Tj\n");
            }
        }
        stream.append("ET\n");
        byte[] contentBytes = stream.toString().getBytes(StandardCharsets.US_ASCII);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        List<Integer> offsets = new ArrayList<>();

        writeAscii(out, "%PDF-1.4\n");

        // 1: Catalog
        offsets.add(out.size());
        writeAscii(out, "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

        // 2: Pages
        offsets.add(out.size());
        writeAscii(out, "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

        // 3: Page
        offsets.add(out.size());
        writeAscii(out, "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
                + "/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n");

        // 4: Courier Font (fixed-width aligns columns cleanly)
        offsets.add(out.size());
        writeAscii(out, "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n");

        // 5: Content stream
        offsets.add(out.size());
        writeAscii(out, "5 0 obj\n<< /Length " + contentBytes.length + " >>\nstream\n");
        out.writeBytes(contentBytes);
        writeAscii(out, "endstream\nendobj\n");

        int xrefPos = out.size();
        writeAscii(out, "xref\n0 6\n");
        writeAscii(out, "0000000000 65535 f \n");
        for (int off : offsets) {
            writeAscii(out, String.format("%010d 00000 n \n", off));
        }
        writeAscii(out, "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF\n");
        return out.toByteArray();
    }

    private static void writeAscii(ByteArrayOutputStream out, String s) {
        out.writeBytes(s.getBytes(StandardCharsets.US_ASCII));
    }

    private static String escapePdfText(String text) {
        return text.replace("\\", "\\\\")
                .replace("(", "\\(")
                .replace(")", "\\)")
                .replaceAll("[^\\x20-\\x7E]", "?");
    }

    private static String safe(String s) {
        return s == null ? "" : s;
    }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max - 3) + "...";
    }
}
