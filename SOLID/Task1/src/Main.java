public class Main {
    public static void main(String[] args) {
        UserValidator validator = new UserValidator();
        UserRepository repository = new InMemoryUserRepository();
        Notifier notifier = new EmailNotifier();
        UserService service = new UserService(validator, repository, notifier);
        service.register("test@gmail.com", "123456");
    }
}
