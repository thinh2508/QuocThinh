package entity;

import org.mindrot.jbcrypt.BCrypt;

public class PasswordUtil {
    public static void main(String[] args) {
        String raw = "admin123"; // mật khẩu gốc
        String hashed = BCrypt.hashpw(raw, BCrypt.gensalt(10));
        System.out.println("Hash: " + hashed);
    }
}