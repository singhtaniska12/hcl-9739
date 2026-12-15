public class FakeNotifier implements Notifier {
    private boolean notificationSent;
    public void send(String email) {
        notificationSent = true;
        System.out.println("Fake notification sent to " + email);
    }
    public boolean isNotificationSent() { return notificationSent; }
}
