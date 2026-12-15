public class MachineMain {
    public static void main(String[] args) {
        SimplePrinter printer = new SimplePrinter();
        printer.print();
        MultiFunctionPrinter machine = new MultiFunctionPrinter();
        machine.print();
        machine.scan();
        machine.fax();
    }
}
