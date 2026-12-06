package com.autocare.invoice;

import com.autocare.invoice.dto.GenerateInvoiceRequest;
import com.autocare.invoice.dto.InvoiceResponse;
import com.autocare.invoice.dto.RecordPaymentRequest;

import java.util.List;

public interface InvoiceService {

    InvoiceResponse generateInvoiceForBooking(Long bookingId, GenerateInvoiceRequest request, String adminUsername);

    InvoiceResponse getInvoiceById(Long invoiceId);

    byte[] generateInvoicePdf(Long invoiceId);

    List<InvoiceResponse> listInvoices();

    InvoiceResponse recordPayment(Long invoiceId, RecordPaymentRequest request, String adminUsername);
}
