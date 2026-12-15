public class ShippingService {
    public double calculate(ShippingCost shippingCost, double weight) {
        return shippingCost.calculateCost(weight);
    }
}
