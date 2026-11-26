package com.hotelbooking.util;

import java.security.SecureRandom;

public final class BookingReferenceGenerator {

    private static final String PREFIX = "HB";
    private static final String CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final int LENGTH = 8;
    private static final SecureRandom RANDOM = new SecureRandom();

    private BookingReferenceGenerator() {
    }

    public static String generate() {
        StringBuilder sb = new StringBuilder(PREFIX.length() + LENGTH);
        sb.append(PREFIX);
        for (int i = 0; i < LENGTH; i++) {
            sb.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        }
        return sb.toString();
    }
}
