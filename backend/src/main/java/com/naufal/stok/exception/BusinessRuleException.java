package com.naufal.stok.exception;

/** Request-nya valid secara format, tapi melanggar aturan bisnis (mis. stok tidak cukup). */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
