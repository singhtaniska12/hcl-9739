public class InMemoryUserRepository implements UserRepository {
    public void save(User user) { System.out.println("User saved: " + user.getEmail()); }
}
