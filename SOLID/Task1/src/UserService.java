public class UserService {
    private final UserValidator validator;
    private final UserRepository repository;
    private final Notifier notifier;
    public UserService(UserValidator validator, UserRepository repository, Notifier notifier) {
        this.validator = validator; this.repository = repository; this.notifier = notifier;
    }
    public void register(String email, String password) {
        validator.validate(email, password);
        User user = new User(email, password);
        repository.save(user);
        notifier.send(email);
    }
}
