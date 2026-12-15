public class Main {
    public static void main(String[] args) {
        UserValidator validator = new UserValidator();
        UserRepository repository = new InMemoryUserRepository();
        FakeNotifier fakeNotifier = new FakeNotifier();
        UserService service = new UserService(validator, repository, fakeNotifier);
        service.register("test@gmail.com", "123456");
        System.out.println(fakeNotifier.isNotificationSent() ? "TEST PASSED" : "TEST FAILED");
    }
}
