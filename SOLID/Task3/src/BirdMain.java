public class BirdMain {
    public static void main(String[] args) {
        Bird sparrow = new Sparrow();
        Bird penguin = new Penguin();
        sparrow.eat();
        penguin.eat();
        Flyable flyingBird = new Sparrow();
        flyingBird.fly();
    }
}
