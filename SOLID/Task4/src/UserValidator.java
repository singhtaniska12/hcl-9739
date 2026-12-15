public class UserValidator {
    public void validate(String email, String password) {
        if (email == null || !email.contains("@")) throw new IllegalArgumentException("Invalid email");
        if (password == null || password.length() < 6) throw new IllegalArgumentException("Password too short");
    }
}
