import com.demo.Calc;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.* ;

public class CalcTest {
    Calc obj = new Calc();
    @Test
    public void sumTest(){
        int result = obj.sum(1, 2);
        assertEquals( 3, result);

    }

    @Test
    public void subTest(){
        int result = obj.sub(1, 2);
        assertEquals( -1, result);
    }
}