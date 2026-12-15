public class Main {
    public static void main(String[] args) {
        ShippingService service = new ShippingService();
        System.out.println("Standard: " + service.calculate(new StandardShipping(), 2));
        System.out.println("Express: " + service.calculate(new ExpressShipping(), 2));
        System.out.println("Overnight: " + service.calculate(new OvernightShipping(), 2));
    }
}
