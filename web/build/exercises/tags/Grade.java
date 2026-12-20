public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(8,3,.25)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(5,1,0)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(6,2,-.5)); } catch (Throwable t) { System.out.println("case2=error"); }
} }