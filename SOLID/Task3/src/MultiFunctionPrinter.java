public class MultiFunctionPrinter implements Printable, Scannable, Faxable {
    public void print() { System.out.println("Printing document"); }
    public void scan() { System.out.println("Scanning document"); }
    public void fax() { System.out.println("Sending fax"); }
}
